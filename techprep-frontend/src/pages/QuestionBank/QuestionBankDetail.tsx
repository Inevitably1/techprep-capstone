import React, { useState, useEffect } from 'react';
import { Typography, Card, Button, Tag, Spin, message, Divider } from 'antd';
import { BookOutlined, PlayCircleOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { questionBankApi } from '../../services/questionBankApi';

const { Title, Paragraph } = Typography;

const QuestionBankDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [questionBank, setQuestionBank] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadQuestionBankDetail();
    }
  }, [id]);

  const loadQuestionBankDetail = async () => {
    setLoading(true);
    try {
      const response = await questionBankApi.getQuestionBankById(Number(id), true);
      if (response.code === 0) {
        setQuestionBank(response.data);
      } else {
        message.error('Failed to load question bank details');
      }
    } catch (error) {
      console.error('Failed to load question bank details:', error);
      message.error('Failed to load question bank details');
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

  const handleStartPractice = () => {
    if (questionBank?.questionPage?.records?.length > 0) {
      const firstQuestion = questionBank.questionPage.records[0];
      navigate(`/question-bank/${id}/question/${firstQuestion.id}`);
    }
  };

  const handleQuestionClick = (question: any) => {
    navigate(`/question-bank/${id}/question/${question.id}`);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!questionBank) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Title level={3}>Question Bank Not Found</Title>
        <Button type="primary" onClick={() => navigate('/question-banks')}>
          Back to Question Banks
        </Button>
      </div>
    );
  }

  const questions = questionBank.questionPage?.records || [];
  const hasQuestions = questions.length > 0;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
      {/* Question Bank Header */}
      <Card style={{ marginBottom: 24, borderRadius: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '24px' }}>
          <div style={{ 
            width: 120, 
            height: 120, 
            borderRadius: '12px',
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
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: '#fff'
              }}>
                <BookOutlined style={{ fontSize: 40 }} />
              </div>
            )}
          </div>
          
          <div style={{ flex: 1 }}>
            <Title level={1} style={{ marginBottom: 12 }}>
              {questionBank.title}
            </Title>
            
            <Paragraph style={{ fontSize: '16px', color: '#666', marginBottom: 16 }}>
              {questionBank.description || 'No description available'}
            </Paragraph>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: 20 }}>
              <span style={{ color: '#999' }}>
                <QuestionCircleOutlined style={{ marginRight: 4 }} />
                {questions.length} Questions
              </span>
              <span style={{ color: '#999' }}>
                Created: {new Date(questionBank.createTime).toLocaleDateString()}
              </span>
            </div>
            
            <Button 
              type="primary" 
              size="large"
              icon={<PlayCircleOutlined />}
              onClick={handleStartPractice}
              disabled={!hasQuestions}
            >
              {hasQuestions ? 'Start Practice' : 'No Questions Available'}
            </Button>
          </div>
        </div>
      </Card>

      <Divider />

      {/* Questions List */}
      <div>
        <Title level={2} style={{ marginBottom: 20 }}>
          <QuestionCircleOutlined style={{ marginRight: 8 }} />
          Questions ({questions.length})
        </Title>
        
        {hasQuestions ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {questions.map((question: any, index: number) => (
              <Card
                key={question.id}
                hoverable
                style={{ borderRadius: '8px' }}
                bodyStyle={{ padding: '16px' }}
                onClick={() => handleQuestionClick(question)}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    display: 'inline-block',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#1890ff',
                    color: '#fff',
                    textAlign: 'center',
                    lineHeight: '24px',
                    fontSize: '12px',
                    flexShrink: 0,
                    marginRight: '12px'
                  }}>
                    {index + 1}
                  </span>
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
                        return tags.slice(0, 3).map((tag: string, tagIndex: number) => (
                          <Tag key={tagIndex} color="blue" style={{ marginRight: 4, fontSize: '12px' }}>
                            {tag}
                          </Tag>
                        ));
                      })()}
                      {(() => {
                        const tags = question.tagList || parseTagsFromString(question.tags);
                        return tags.length > 3 && (
                          <Tag color="default" style={{ fontSize: '12px' }}>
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
        ) : (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <QuestionCircleOutlined style={{ fontSize: 64, color: '#ccc', marginBottom: 16 }} />
            <Title level={3} style={{ color: '#999' }}>
              No Questions Available
            </Title>
            <p style={{ color: '#666' }}>
              This question bank doesn't have any questions yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionBankDetail;
