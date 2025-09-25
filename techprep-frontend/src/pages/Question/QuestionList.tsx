import React, { useState, useEffect } from 'react';
import { Typography, Card, Spin, Input, Select, Space, Pagination } from 'antd';
import { QuestionCircleOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { questionApi } from '../../services/questionApi';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

const QuestionList: React.FC = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [searchParams, setSearchParams] = useState({
    title: '',
    tags: [] as string[],
  });

  useEffect(() => {
    loadQuestions();
  }, [pagination.current]);

  // Remove auto-search useEffect - now search only on manual trigger

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const requestParams: any = {
        current: pagination.current,
        pageSize: pagination.pageSize,
        sortField: 'createTime',
        sortOrder: 'desc',
        ...searchParams
      };

      // Remove empty search params
      Object.keys(requestParams).forEach(key => {
        if (requestParams[key] === '' || (Array.isArray(requestParams[key]) && requestParams[key].length === 0)) {
          delete requestParams[key];
        }
      });

      const response = await questionApi.getQuestionList(requestParams);
      if (response.code === 0) {
        setQuestions(response.data.records);
        setPagination(prev => ({
          ...prev,
          total: response.data.total,
        }));
      }
    } catch (error) {
      console.error('Failed to load questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Reset to first page and load data manually
    setPagination(prev => ({ ...prev, current: 1 }));
    loadQuestions();
  };

  const handleReset = () => {
    setSearchParams({ title: '', tags: [] });
    setPagination(prev => ({ ...prev, current: 1 }));
    // Trigger search after reset - we need to use setTimeout to ensure state is updated
    setTimeout(() => {
      loadQuestions();
    }, 0);
  };

  const handlePageChange = (page: number, pageSize?: number) => {
    setPagination(prev => ({
      ...prev,
      current: page,
      pageSize: pageSize || prev.pageSize,
    }));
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
      <div style={{ marginBottom: 32 }}>
        <Title level={1} style={{ textAlign: 'center', marginBottom: 16 }}>
          <QuestionCircleOutlined style={{ marginRight: 8 }} />
          Questions
        </Title>
        <p style={{ textAlign: 'center', fontSize: '16px', color: '#666', marginBottom: 24 }}>
          Browse all available questions and practice your skills
        </p>
        
        {/* Search Section */}
        <div style={{ maxWidth: 600, margin: '0 auto', marginBottom: 24 }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Search
              placeholder="Search questions by title..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchParams.title}
              onChange={(e) => setSearchParams(prev => ({ ...prev, title: e.target.value }))}
              onSearch={handleSearch}
            />
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <Select
                mode="tags"
                placeholder="Filter by tags"
                value={searchParams.tags}
                onChange={(value) => setSearchParams(prev => ({ ...prev, tags: value }))}
                style={{ flex: 1 }}
              />
              <Space>
                <button 
                  onClick={handleSearch}
                  style={{
                    padding: '6px 16px',
                    background: '#1890ff',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Search
                </button>
                <button 
                  onClick={handleReset}
                  style={{
                    padding: '6px 16px',
                    background: '#f5f5f5',
                    color: '#666',
                    border: '1px solid #d9d9d9',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Reset
                </button>
              </Space>
            </div>
          </Space>
        </div>
      </div>

      {/* Questions List */}
      {questions.length > 0 ? (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: 16 }}>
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
                          <span
                            key={index}
                            style={{
                              display: 'inline-block',
                              padding: '2px 8px',
                              background: '#e6f7ff',
                              color: '#1890ff',
                              borderRadius: '4px',
                              fontSize: '12px',
                              marginRight: '4px'
                            }}
                          >
                            {tag}
                          </span>
                        ));
                      })()}
                      {(() => {
                        const tags = question.tagList || parseTagsFromString(question.tags);
                        return tags.length > 3 && (
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '2px 8px',
                              background: '#f5f5f5',
                              color: '#666',
                              borderRadius: '4px',
                              fontSize: '12px'
                            }}
                          >
                            +{tags.length - 3}
                          </span>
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

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Pagination
              current={pagination.current}
              pageSize={pagination.pageSize}
              total={pagination.total}
              onChange={handlePageChange}
              showSizeChanger={false}
              showQuickJumper
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} questions`}
            />
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <QuestionCircleOutlined style={{ fontSize: 64, color: '#ccc', marginBottom: 16 }} />
          <Title level={3} style={{ color: '#999' }}>
            {searchParams.title || searchParams.tags.length > 0 ? 'No questions found' : 'No questions available'}
          </Title>
          <p style={{ color: '#666' }}>
            {searchParams.title || searchParams.tags.length > 0
              ? 'Try adjusting your search terms'
              : 'Questions will appear here when they are created'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default QuestionList;
