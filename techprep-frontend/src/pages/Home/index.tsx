import React, { useState, useEffect } from 'react';
import { Typography, Row, Col, Card, Tag, List, Divider, Spin } from 'antd';
import { BookOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { questionBankApi } from '../../services/questionBankApi';
import { questionApi } from '../../services/questionApi';

const { Title } = Typography;
const { Meta } = Card;

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [questionBanks, setQuestionBanks] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load latest question banks (12 items)
      const questionBankResponse = await questionBankApi.getQuestionBankList({
        current: 1,
        pageSize: 12,
        sortField: 'createTime',
        sortOrder: 'desc'
      });

      // Load latest questions (15 items)
      const questionResponse = await questionApi.getQuestionList({
        current: 1,
        pageSize: 15,
        sortField: 'createTime',
        sortOrder: 'desc'
      });

      if (questionBankResponse.code === 0) {
        setQuestionBanks(questionBankResponse.data.records);
      }

      if (questionResponse.code === 0) {
        setQuestions(questionResponse.data.records);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Parse tags from string
  const parseTagsFromString = (tagsStr?: string): string[] => {
    if (!tagsStr) return [];
    try {
      return JSON.parse(tagsStr);
    } catch {
      return [];
    }
  };

  const handleQuestionBankClick = (questionBank: any) => {
    navigate(`/question-bank/${questionBank.id}`);
  };

  const handleQuestionClick = (question: any) => {
    navigate(`/question/${question.id}`);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <Title level={1}>Welcome to TechPrep</Title>
        <p style={{ fontSize: '16px', color: '#666' }}>
          Your technical interview preparation platform – Practice questions and master your skills
        </p>
      </div>

      {/* Latest Question Banks Section */}
      <div style={{ marginBottom: 50 }}>
        <Title level={2} style={{ marginBottom: 20 }}>
          <BookOutlined style={{ marginRight: 8 }} />
          Latest Question Banks
        </Title>
        <Row gutter={[16, 16]}>
          {questionBanks.map((questionBank: any) => (
            <Col xs={24} sm={12} md={8} lg={6} key={questionBank.id}>
              <Card
                hoverable
                style={{ borderRadius: '8px', height: '100px' }}
                bodyStyle={{ padding: '12px', height: '100%' }}
                onClick={() => handleQuestionBankClick(questionBank)}
              >
                <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                  <div style={{
                    width: 50,
                    height: 50,
                    marginRight: 12,
                    borderRadius: '8px',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}>
                    {questionBank.picture ? (
                      <img
                        alt={questionBank.title}
                        src={questionBank.picture}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '100%',
                        background: '#f0f0f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#999'
                      }}>
                        <BookOutlined style={{ fontSize: 20 }} />
                      </div>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{
                      margin: '0 0 8px 0',
                      fontSize: '14px',
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {questionBank.title}
                    </h3>
                    <p style={{
                      margin: 0,
                      color: '#666',
                      fontSize: '12px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {questionBank.description || 'No description'}
                    </p>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      <Divider />

      {/* Latest Questions Section */}
      <div>
        <Title level={2} style={{ marginBottom: 20 }}>
          <QuestionCircleOutlined style={{ marginRight: 8 }} />
          Latest Questions
        </Title>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {questions.map((question: any) => (
            <Card
              key={question.id}
              hoverable
              style={{ borderRadius: '8px' }}
              bodyStyle={{ padding: '16px' }}
              onClick={() => handleQuestionClick(question)}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ flex: 1, minWidth: 0, marginRight: 16 }}>
                  <h4 style={{
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 500,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {question.title}
                  </h4>
                </div>
                <div style={{ flex: 1, display: 'flex', justifyContent: 'center', marginRight: 16 }}>
                  <div>
                    {(() => {
                      const tags = question.tagList || parseTagsFromString(question.tags);
                      return tags.slice(0, 3).map((tag: string, index: number) => (
                        <Tag key={index} color="blue" size="small" style={{ marginRight: 4 }}>
                          {tag}
                        </Tag>
                      ));
                    })()}
                    {(() => {
                      const tags = question.tagList || parseTagsFromString(question.tags);
                      return tags.length > 3 && (
                        <Tag color="default" size="small">
                          +{tags.length - 3}
                        </Tag>
                      );
                    })()}
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  <span style={{ fontSize: '12px', color: '#999', whiteSpace: 'nowrap' }}>
                    {new Date(question.createTime).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
