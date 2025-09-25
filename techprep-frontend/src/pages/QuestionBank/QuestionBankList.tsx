import React, { useState, useEffect } from 'react';
import { Typography, Row, Col, Card, Spin, Input } from 'antd';
import { BookOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { questionBankApi } from '../../services/questionBankApi';

const { Title } = Typography;
const { Search } = Input;

const QuestionBankList: React.FC = () => {
  const navigate = useNavigate();
  const [questionBanks, setQuestionBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadQuestionBanks();
  }, []);

  const loadQuestionBanks = async (search?: string) => {
    setLoading(true);
    try {
      const params: any = {
        current: 1,
        pageSize: 200, // Load more question banks since we don't need pagination
        sortField: 'createTime',
        sortOrder: 'desc'
      };

      if (search) {
        params.searchText = search;
      }

      const response = await questionBankApi.getQuestionBankList(params);
      if (response.code === 0) {
        setQuestionBanks(response.data.records);
      }
    } catch (error) {
      console.error('Failed to load question banks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    loadQuestionBanks(value);
  };

  const handleQuestionBankClick = (questionBank: any) => {
    navigate(`/question-bank/${questionBank.id}`);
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
      <div style={{ marginBottom: 32 }}>
        <Title level={1} style={{ textAlign: 'center', marginBottom: 16 }}>
          <BookOutlined style={{ marginRight: 8 }} />
          Question Banks
        </Title>
        <p style={{ textAlign: 'center', fontSize: '16px', color: '#666', marginBottom: 24 }}>
          Browse all available question banks and start practicing
        </p>
        
        {/* Search Bar */}
        <div style={{ maxWidth: 400, margin: '0 auto' }}>
          <Search
            placeholder="Search question banks..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={handleSearch}
          />
        </div>
      </div>

      {/* Question Banks Grid */}
      {questionBanks.length > 0 ? (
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
      ) : (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <BookOutlined style={{ fontSize: 64, color: '#ccc', marginBottom: 16 }} />
          <Title level={3} style={{ color: '#999' }}>
            {searchText ? 'No question banks found' : 'No question banks available'}
          </Title>
          <p style={{ color: '#666' }}>
            {searchText ? 'Try adjusting your search terms' : 'Question banks will appear here when they are created'}
          </p>
        </div>
      )}
    </div>
  );
};

export default QuestionBankList;
