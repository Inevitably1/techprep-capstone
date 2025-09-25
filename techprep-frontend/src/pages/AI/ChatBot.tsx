import React, { useState, useEffect, useRef } from 'react';
import { Card, Input, Button, Space, Typography, Spin, message, Divider, List, Modal } from 'antd';
import { SendOutlined, RobotOutlined, UserOutlined, PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import MDEditor from '@uiw/react-md-editor';
import { useAppSelector } from '../../hooks/redux';
import { geminiApi } from '../../services/geminiApi';

const { Title, Text } = Typography;
const { TextArea } = Input;

interface ChatMessage {
  id: number;
  conversationId: number;
  userId: number;
  message: string;
  isUserMessage: boolean;
  createTime: string;
}

interface Conversation {
  id: number;
  userId: number;
  title: string;
  lastMessageTime: string;
  createTime: string;
}

const ChatBot: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, isLoggedIn } = useAppSelector((state) => state.user);
  
  // Conversation management
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  
  // Title editing
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  
  // Chat functionality
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      message.warning('Please login to use AI Chatbot');
      navigate('/login');
      return;
    }
    loadConversations();
  }, [isLoggedIn, navigate]);

  // Auto scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      const conversationList = await geminiApi.getUserConversations();
      setConversations(conversationList);
      
      // Select first conversation or create new one if none exists
      if (conversationList.length > 0) {
        selectConversation(conversationList[0]);
      } else {
        createNewConversation();
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const createNewConversation = async () => {
    try {
      const newConversation = await geminiApi.createNewConversation();
      setConversations(prev => [newConversation, ...prev]);
      selectConversation(newConversation);
      message.success('New conversation created');
    } catch (error) {
      console.error('Failed to create conversation:', error);
      message.error('Failed to create new conversation');
    }
  };

  const selectConversation = (conversation: Conversation) => {
    setCurrentConversationId(conversation.id);
    setCurrentConversation(conversation);
    loadConversationHistory(conversation.id);
  };

  const loadConversationHistory = async (conversationId: number) => {
    setLoading(true);
    try {
      const history = await geminiApi.getConversationHistory(conversationId);
      setMessages(history);
    } catch (error) {
      console.error('Failed to load conversation history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim() || !currentConversationId) {
      message.warning('Please select a conversation and enter a message');
      return;
    }

    const userMessage = currentMessage.trim();
    setCurrentMessage('');
    setIsStreaming(true);
    setStreamingMessage('');

    // Add user message to local state immediately
    const tempUserMessage: ChatMessage = {
      id: Date.now(),
      conversationId: currentConversationId,
      userId: currentUser?.id || 0,
      message: userMessage,
      isUserMessage: true,
      createTime: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMessage]);

    try {
      let fullAiResponse = '';
      
      await geminiApi.sendConversationMessageStream(
        currentConversationId,
        userMessage,
        (chunk: string) => {
          fullAiResponse += chunk;
          setStreamingMessage(fullAiResponse);
        }
      );

      // When streaming is complete, add AI message to messages list
      if (fullAiResponse) {
        const aiMessage: ChatMessage = {
          id: Date.now() + 1,
          conversationId: currentConversationId,
          userId: currentUser?.id || 0,
          message: fullAiResponse,
          isUserMessage: false,
          createTime: new Date().toISOString(),
        };
        setMessages(prev => [...prev, aiMessage]);
      }

    } catch (error) {
      console.error('Chat streaming error:', error);
      message.error('Failed to send message');
    } finally {
      setIsStreaming(false);
      setStreamingMessage('');
    }
  };

  const handleResetConversation = async () => {
    if (!currentConversationId) return;

    try {
      await geminiApi.resetConversation(currentConversationId);
      setMessages([]);
      setStreamingMessage('');
      message.success('Conversation reset successfully');
    } catch (error) {
      console.error('Reset conversation error:', error);
      message.error('Failed to reset conversation');
    }
  };

  const handleDeleteConversation = async (conversationId: number) => {
    try {
      await geminiApi.deleteConversation(conversationId);
      setConversations(prev => prev.filter(c => c.id !== conversationId));
      
      // If deleted conversation was selected, select another or create new
      if (currentConversationId === conversationId) {
        const remaining = conversations.filter(c => c.id !== conversationId);
        if (remaining.length > 0) {
          selectConversation(remaining[0]);
        } else {
          createNewConversation();
        }
      }
      
      message.success('Conversation deleted successfully');
    } catch (error) {
      console.error('Delete conversation error:', error);
      message.error('Failed to delete conversation');
    }
  };

  const startEditing = (conversationId: number, currentTitle: string) => {
    setEditingId(conversationId);
    setEditingTitle(currentTitle);
  };

  const handleSaveTitle = async (conversationId: number) => {
    if (!editingTitle.trim()) {
      message.warning('Title cannot be empty');
      return;
    }

    try {
      await geminiApi.updateConversationTitle(conversationId, editingTitle.trim());
      
      // Update local state
      setConversations(prev => 
        prev.map(c => 
          c.id === conversationId 
            ? { ...c, title: editingTitle.trim() }
            : c
        )
      );
      
      // Update current conversation if it's the one being edited
      if (currentConversationId === conversationId) {
        setCurrentConversation(prev => 
          prev ? { ...prev, title: editingTitle.trim() } : null
        );
      }
      
      setEditingId(null);
      setEditingTitle('');
      message.success('Conversation renamed successfully');
    } catch (error) {
      console.error('Update title error:', error);
      message.error('Failed to rename conversation');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const handleEditKeyPress = (e: React.KeyboardEvent, conversationId: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveTitle(conversationId);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isLoggedIn) {
    return null; // Will redirect in useEffect
  }

  return (
    <div style={{ 
      height: '100vh', 
      padding: '24px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'row',
      maxWidth: '1400px', 
      margin: '0 auto',
      gap: '24px'
    }}>
      {/* Conversation List Sidebar */}
      <div style={{ 
        width: '300px',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '16px'
        }}>
          <Title level={4} style={{ margin: 0 }}>Conversations</Title>
          <Button 
            icon={<PlusOutlined />} 
            onClick={createNewConversation}
            type="primary"
            size="small"
          >
            New
          </Button>
        </div>

        <Card 
          style={{ 
            flex: 1,
            minHeight: 0
          }}
          bodyStyle={{ 
            padding: '8px',
            height: '100%'
          }}
        >
          <List
            dataSource={conversations}
            renderItem={(conversation) => (
              <List.Item
                style={{
                  padding: '8px 12px',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  marginBottom: '4px',
                  background: currentConversationId === conversation.id ? '#e6f7ff' : 'transparent',
                  border: currentConversationId === conversation.id ? '1px solid #1890ff' : '1px solid transparent'
                }}
                onClick={() => editingId !== conversation.id && selectConversation(conversation)}
                actions={[
                  <Button
                    key="delete"
                    icon={<DeleteOutlined />}
                    size="small"
                    type="text"
                    danger
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conversation.id);
                    }}
                  />
                ]}
              >
                <List.Item.Meta
                  title={
                    editingId === conversation.id ? (
                      <Input
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => handleEditKeyPress(e, conversation.id)}
                        onBlur={() => handleSaveTitle(conversation.id)}
                        autoFocus
                        size="small"
                        style={{ 
                          fontSize: '14px',
                          fontWeight: currentConversationId === conversation.id ? 'bold' : 'normal'
                        }}
                      />
                    ) : (
                      <Text 
                        ellipsis={{ tooltip: conversation.title }}
                        style={{ 
                          color: currentConversationId === conversation.id ? '#1890ff' : 'inherit',
                          fontWeight: currentConversationId === conversation.id ? 'bold' : 'normal',
                          cursor: 'pointer'
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          startEditing(conversation.id, conversation.title);
                        }}
                      >
                        {conversation.title}
                      </Text>
                    )
                  }
                  description={
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {new Date(conversation.lastMessageTime).toLocaleDateString()}
                    </Text>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      </div>

      {/* Chat Interface */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '16px',
          flexShrink: 0
        }}>
          <Title level={3} style={{ margin: 0 }}>
            <RobotOutlined /> {currentConversation?.title || 'Select a conversation'}
          </Title>
          {currentConversationId && (
            <Button 
              icon={<DeleteOutlined />} 
              onClick={handleResetConversation}
              type="text"
              danger
              size="small"
            >
              Clear Chat
            </Button>
          )}
        </div>

        <Card 
          style={{ 
            flex: 1,
            minHeight: 0,
            display: 'flex', 
            flexDirection: 'column' 
          }}
          bodyStyle={{ 
            flex: 1, 
            minHeight: 0,
            padding: 0, 
            display: 'flex', 
            flexDirection: 'column' 
          }}
        >
          {/* Messages Container */}
          <div style={{ 
            flex: 1, 
            minHeight: 0,
            overflowY: 'auto', 
            padding: '16px',
            background: '#fafafa'
          }}>
            {!currentConversationId ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                <RobotOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                <p>Select a conversation to start chatting with the AI assistant!</p>
              </div>
            ) : loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <p style={{ marginTop: '16px', color: '#666' }}>Loading chat history...</p>
              </div>
            ) : (
              <>
                {messages.length === 0 && !isStreaming && (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <RobotOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <p>Start a conversation with the AI Interview Prep Coach!</p>
                    <p>Ask about technical interviews, coding tips, or career advice.</p>
                  </div>
                )}

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      marginBottom: '16px',
                      display: 'flex',
                      justifyContent: msg.isUserMessage ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '70%',
                        padding: '12px 16px',
                        borderRadius: '12px',
                        background: msg.isUserMessage ? '#1890ff' : '#fff',
                        color: msg.isUserMessage ? '#fff' : '#000',
                        border: msg.isUserMessage ? 'none' : '1px solid #e8e8e8',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                        {msg.isUserMessage ? (
                          <UserOutlined style={{ marginRight: '8px' }} />
                        ) : (
                          <RobotOutlined style={{ marginRight: '8px' }} />
                        )}
                        <Text strong style={{ color: msg.isUserMessage ? '#fff' : '#000' }}>
                          {msg.isUserMessage ? 'You' : 'AI Interview Coach'}
                        </Text>
                      </div>
                      {msg.isUserMessage ? (
                        <div style={{ whiteSpace: 'pre-wrap' }}>
                          {msg.message}
                        </div>
                      ) : (
                        <div data-color-mode="light">
                          <MDEditor.Markdown 
                            source={msg.message} 
                            style={{ background: 'transparent' }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Streaming AI Response */}
                {isStreaming && (
                  <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-start' }}>
                    <div
                      style={{
                        maxWidth: '70%',
                        padding: '12px 16px',
                        borderRadius: '12px',
                        background: '#fff',
                        border: '1px solid #e8e8e8',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                        <RobotOutlined style={{ marginRight: '8px' }} />
                        <Text strong>AI Interview Coach</Text>
                        <Spin size="small" style={{ marginLeft: '8px' }} />
                      </div>
                      {streamingMessage ? (
                        <div data-color-mode="light">
                          <MDEditor.Markdown 
                            source={streamingMessage} 
                            style={{ background: 'transparent' }}
                          />
                        </div>
                      ) : (
                        <Text type="secondary">AI is thinking...</Text>
                      )}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <Divider style={{ margin: 0 }} />

          {/* Input Area */}
          <div style={{ 
            padding: '16px', 
            background: '#fff',
            flexShrink: 0
          }}>
            <Space.Compact style={{ width: '100%' }}>
              <TextArea
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
                autoSize={{ minRows: 1, maxRows: 4 }}
                disabled={isStreaming || !currentConversationId}
                style={{ resize: 'none' }}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSendMessage}
                loading={isStreaming}
                disabled={!currentMessage.trim() || isStreaming || !currentConversationId}
                style={{ height: 'auto' }}
              >
                Send
              </Button>
            </Space.Compact>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ChatBot;