import React, { useState, useEffect } from 'react';
import { Typography, Card, Button, Spin, message, Space, Tabs } from 'antd';
import { QuestionCircleOutlined, EyeOutlined, EyeInvisibleOutlined, ArrowLeftOutlined, RobotOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import MDEditor from '@uiw/react-md-editor';
import { questionApi } from '../../services/questionApi';
import { geminiApi } from '../../services/geminiApi';

const { Title } = Typography;

const QuestionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [question, setQuestion] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  
  // AI Analysis states
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [followUpQuestions, setFollowUpQuestions] = useState<string>('');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [followUpLoading, setFollowUpLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadQuestionDetail();
    }
  }, [id]);

  const loadQuestionDetail = async () => {
    setLoading(true);
    try {
      const response = await questionApi.getQuestionById(Number(id));
      if (response.code === 0) {
        setQuestion(response.data);
      } else {
        message.error('Failed to load question details');
      }
    } catch (error) {
      console.error('Failed to load question details:', error);
      message.error('Failed to load question details');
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

  const loadAiAnalysis = async () => {
    if (aiAnalysis || !id) return; // Skip if already loaded
    
    setAnalysisLoading(true);
    try {
      const analysis = await geminiApi.analyzeQuestion(Number(id));
      setAiAnalysis(analysis);
    } catch (error) {
      console.error('Failed to load AI analysis:', error);
      message.error('Failed to load AI analysis');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const loadFollowUpQuestions = async () => {
    if (followUpQuestions || !id) return; // Skip if already loaded
    
    setFollowUpLoading(true);
    try {
      const questions = await geminiApi.generateFollowUpQuestions(Number(id));
      setFollowUpQuestions(questions);
    } catch (error) {
      console.error('Failed to load follow-up questions:', error);
      message.error('Failed to load follow-up questions');
    } finally {
      setFollowUpLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!question) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Title level={3}>Question Not Found</Title>
        <Button type="primary" onClick={() => navigate('/questions')}>
          Back to Questions
        </Button>
      </div>
    );
  }

  const tags = question.tagList || parseTagsFromString(question.tags);

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate(-1)}
          style={{ marginBottom: 16 }}
        >
          Back
        </Button>
        
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
          <QuestionCircleOutlined style={{ fontSize: 24, color: '#1890ff', marginRight: 12 }} />
          <Title level={1} style={{ margin: 0 }}>
            {question.title}
          </Title>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: 16 }}>
          <div>
            {tags.map((tag: string, index: number) => (
              <span
                key={index}
                style={{
                  display: 'inline-block',
                  padding: '4px 12px',
                  background: '#e6f7ff',
                  color: '#1890ff',
                  borderRadius: '6px',
                  fontSize: '14px',
                  marginRight: '8px'
                }}
              >
                {tag}
              </span>
            ))}
          </div>
          <span style={{ color: '#999', fontSize: '14px' }}>
            Created: {new Date(question.createTime).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Question Content */}
      <Card 
        title="Question" 
        style={{ marginBottom: 24, borderRadius: '8px' }}
        headStyle={{ background: '#fafafa', fontWeight: 600 }}
      >
        <div data-color-mode="light">
          <MDEditor.Markdown 
            source={question.content || 'No content available'} 
            style={{ background: 'transparent' }}
          />
        </div>
      </Card>

      {/* Answer and Analysis Section */}
      <Card 
        title="Question Analysis"
        style={{ borderRadius: '8px' }}
        headStyle={{ background: '#fafafa', fontWeight: 600 }}
      >
        <Tabs 
          defaultActiveKey="answer" 
          items={[
            {
              key: 'answer',
              label: 'Answer',
              children: (
                <div>
                  <div style={{ marginBottom: 16 }}>
                    <Button
                      type="text"
                      icon={showAnswer ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                      onClick={() => setShowAnswer(!showAnswer)}
                      style={{ color: '#1890ff' }}
                    >
                      {showAnswer ? 'Hide Answer' : 'Show Answer'}
                    </Button>
                  </div>
                  {showAnswer ? (
                    <div data-color-mode="light">
                      <MDEditor.Markdown 
                        source={question.answer || 'No answer available'} 
                        style={{ background: 'transparent' }}
                      />
                    </div>
                  ) : (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '40px', 
                      color: '#999',
                      background: '#fafafa',
                      borderRadius: '6px'
                    }}>
                      <EyeInvisibleOutlined style={{ fontSize: 32, marginBottom: 12 }} />
                      <p>Click "Show Answer" to reveal the solution</p>
                    </div>
                  )}
                </div>
              )
            },
            {
              key: 'analysis',
              label: (
                <span>
                  <RobotOutlined /> AI Analysis
                </span>
              ),
              children: (
                <div>
                  {analysisLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <Spin size="large" />
                      <p style={{ marginTop: 16, color: '#666' }}>AI is analyzing the question...</p>
                    </div>
                  ) : aiAnalysis ? (
                    <div data-color-mode="light">
                      <MDEditor.Markdown 
                        source={aiAnalysis} 
                        style={{ background: 'transparent' }}
                      />
                    </div>
                  ) : (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '40px', 
                      color: '#999',
                      background: '#fafafa',
                      borderRadius: '6px'
                    }}>
                      <RobotOutlined style={{ fontSize: 32, marginBottom: 12 }} />
                      <p>Click this tab to get AI analysis of the question</p>
                      <Button type="primary" onClick={loadAiAnalysis}>
                        Generate AI Analysis
                      </Button>
                    </div>
                  )}
                </div>
              )
            },
            {
              key: 'followup',
              label: (
                <span>
                  <RobotOutlined /> Follow-up Questions
                </span>
              ),
              children: (
                <div>
                  {followUpLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                      <Spin size="large" />
                      <p style={{ marginTop: 16, color: '#666' }}>AI is generating follow-up questions...</p>
                    </div>
                  ) : followUpQuestions ? (
                    <div data-color-mode="light">
                      <MDEditor.Markdown 
                        source={followUpQuestions} 
                        style={{ background: 'transparent' }}
                      />
                    </div>
                  ) : (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '40px', 
                      color: '#999',
                      background: '#fafafa',
                      borderRadius: '6px'
                    }}>
                      <RobotOutlined style={{ fontSize: 32, marginBottom: 12 }} />
                      <p>Click this tab to get AI-generated follow-up questions</p>
                      <Button type="primary" onClick={loadFollowUpQuestions}>
                        Generate Follow-up Questions
                      </Button>
                    </div>
                  )}
                </div>
              )
            }
          ]}
          onChange={(activeKey) => {
            if (activeKey === 'analysis') {
              loadAiAnalysis();
            } else if (activeKey === 'followup') {
              loadFollowUpQuestions();
            }
          }}
        />
      </Card>

      {/* Navigation */}
      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Space>
          <Button onClick={() => navigate('/questions')}>
            All Questions
          </Button>
          <Button type="primary" onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default QuestionDetail;
