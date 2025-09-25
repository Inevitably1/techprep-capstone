import React, { useState, useEffect } from 'react';
import { Typography, Card, Button, Spin, message, Menu, Layout, Tabs } from 'antd';
import { QuestionCircleOutlined, EyeOutlined, EyeInvisibleOutlined, ArrowLeftOutlined, BookOutlined, RobotOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import MDEditor from '@uiw/react-md-editor';
import { questionApi } from '../../services/questionApi';
import { questionBankApi } from '../../services/questionBankApi';
import { geminiApi } from '../../services/geminiApi';

const { Title } = Typography;
const { Sider, Content } = Layout;

const QuestionDetailWithBank: React.FC = () => {
  const { bankId, questionId } = useParams<{ bankId: string; questionId: string }>();
  const navigate = useNavigate();
  const [question, setQuestion] = useState<any>(null);
  const [questionBank, setQuestionBank] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  
  // AI Analysis states
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [followUpQuestions, setFollowUpQuestions] = useState<string>('');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [followUpLoading, setFollowUpLoading] = useState(false);

  useEffect(() => {
    if (bankId && questionId) {
      loadData();
    }
  }, [bankId, questionId]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load question bank with questions
      const bankResponse = await questionBankApi.getQuestionBankById(Number(bankId), true);
      if (bankResponse.code === 0) {
        setQuestionBank(bankResponse.data);
        const questionsList = bankResponse.data.questionPage?.records || [];
        setQuestions(questionsList);
      }

      // Load current question details
      const questionResponse = await questionApi.getQuestionById(Number(questionId));
      if (questionResponse.code === 0) {
        setQuestion(questionResponse.data);
      } else {
        message.error('Failed to load question details');
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      message.error('Failed to load data');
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

  const handleQuestionSelect = (selectedQuestionId: string) => {
    navigate(`/question-bank/${bankId}/question/${selectedQuestionId}`);
    setShowAnswer(false);
    // Reset AI analysis when switching questions
    setAiAnalysis('');
    setFollowUpQuestions('');
  };

  const loadAiAnalysis = async () => {
    if (aiAnalysis || !questionId) return; // Skip if already loaded
    
    setAnalysisLoading(true);
    try {
      const analysis = await geminiApi.analyzeQuestion(Number(questionId));
      setAiAnalysis(analysis);
    } catch (error) {
      console.error('Failed to load AI analysis:', error);
      message.error('Failed to load AI analysis');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const loadFollowUpQuestions = async () => {
    if (followUpQuestions || !questionId) return; // Skip if already loaded
    
    setFollowUpLoading(true);
    try {
      const questions = await geminiApi.generateFollowUpQuestions(Number(questionId));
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

  if (!question || !questionBank) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Title level={3}>Question Not Found</Title>
        <Button type="primary" onClick={() => navigate(`/question-bank/${bankId}`)}>
          Back to Question Bank
        </Button>
      </div>
    );
  }

  const tags = question.tagList || parseTagsFromString(question.tags);

  // Generate menu items for questions
  const menuItems = questions.map((q: any, index: number) => ({
    key: q.id.toString(),
    label: (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        padding: '4px 0'
      }}>
        <span style={{
          display: 'inline-block',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          background: q.id.toString() === questionId ? '#1890ff' : '#f0f0f0',
          color: q.id.toString() === questionId ? '#fff' : '#666',
          textAlign: 'center',
          lineHeight: '20px',
          fontSize: '12px',
          marginRight: '8px',
          flexShrink: 0
        }}>
          {index + 1}
        </span>
        <span style={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {q.title}
        </span>
      </div>
    ),
  }));

  return (
    <div style={{ width: '100%', height: '100vh', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 1400, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(`/question-bank/${bankId}`)}
            style={{ marginBottom: 12 }}
          >
            Back to {questionBank.title}
          </Button>
        </div>

        {/* Main Content */}
        <Layout style={{ flex: 1, background: '#fff' }}>
        {/* Left Sidebar - Question List */}
        <Sider
          width={460}
          style={{
            background: '#fff',
            borderRight: '1px solid #f0f0f0',
            overflow: 'auto'
          }}
        >
          <div style={{ padding: '16px', paddingLeft: '110px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
              <BookOutlined style={{ fontSize: 16, color: '#1890ff', marginRight: 8 }} />
              <span style={{ fontWeight: 600, fontSize: '14px' }}>
                Questions ({questions.length})
              </span>
            </div>
            <Menu
              mode="inline"
              selectedKeys={[questionId || '']}
              items={menuItems}
              onClick={({ key }) => handleQuestionSelect(key)}
              style={{ border: 'none' }}
            />
          </div>
        </Sider>

        {/* Right Content - Question Detail */}
        <Content style={{ padding: '24px', overflow: 'auto', background: '#fff' }}>
          <div style={{ maxWidth: 800 }}>
            {/* Question Header */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                <QuestionCircleOutlined style={{ fontSize: 24, color: '#1890ff', marginRight: 12 }} />
                <Title level={1} style={{ margin: 0 }}>
                  {question.title}
                </Title>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
          </div>
        </Content>
        </Layout>
      </div>
    </div>
  );
};

export default QuestionDetailWithBank;
