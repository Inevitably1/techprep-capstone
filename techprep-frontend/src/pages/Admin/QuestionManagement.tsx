import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Modal,
  Form,
  message,
  Popconfirm,
  Card,
  Tag,
  Select,
  InputNumber,
  Alert,
  Collapse
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, RobotOutlined } from '@ant-design/icons';
import MDEditor from '@uiw/react-md-editor';
import { questionApi } from '../../services/questionApi';
import { questionBankApi } from '../../services/questionBankApi';
import { questionBankQuestionApi } from '../../services/questionBankQuestionApi';
import { geminiApi } from '../../services/geminiApi';

const { Option } = Select;
const { Panel } = Collapse;

const QuestionManagement: React.FC = () => {
  const [questions, setQuestions] = useState([]);
  const [questionBanks, setQuestionBanks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [searchParams, setSearchParams] = useState({
    id: '',
    title: '',
    tags: [] as string[],
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [form] = Form.useForm();
  const [contentValue, setContentValue] = useState('');
  const [answerValue, setAnswerValue] = useState('');

  // AI generation related state
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiForm] = Form.useForm();

  // Load questions data
  const loadQuestions = async () => {
    setLoading(true);
    try {
      const params = {
        current: pagination.current,
        pageSize: pagination.pageSize,
        ...searchParams,
      };
      
      // Remove empty search params
      Object.keys(params).forEach(key => {
        if ((params as any)[key] === '' || (Array.isArray((params as any)[key]) && (params as any)[key].length === 0)) {
          delete (params as any)[key];
        }
      });

      const response = await questionApi.getQuestionListForAdmin(params);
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

  const loadQuestionBanks = async () => {
    try {
      const response = await questionBankApi.getQuestionBankListForAdmin({ current: 1, pageSize: 100 });
      if (response.code === 0) {
        setQuestionBanks(response.data.records);
      }
    } catch (error) {
      console.error('Failed to load question banks:', error);
    }
  };

  useEffect(() => {
    loadQuestions();
    loadQuestionBanks();
  }, [pagination.current, pagination.pageSize]);

  // Handle search
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
    loadQuestions();
  };

  // Handle table pagination change
  const handleTableChange = (newPagination: any) => {
    setPagination(prev => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  // Handle create/edit question
  const handleSaveQuestion = async (values: any) => {
    try {
      const questionData = {
        title: values.title,
        content: contentValue,
        tags: values.tags,
        answer: answerValue,
      };

      if (editingQuestion) {
        await questionApi.updateQuestion({ ...questionData, id: editingQuestion!.id });
        message.success('Question updated successfully');
      } else {
        const createResponse = await questionApi.addQuestion(questionData);
        if (createResponse.code === 0 && values.questionBankId) {
          await questionBankQuestionApi.addQuestionToBank({
            questionId: createResponse.data,
            questionBankId: values.questionBankId
          });
        }
        message.success('Question created and added to question bank successfully');
      }
      setModalVisible(false);
      setEditingQuestion(null);
      form.resetFields();
      setContentValue('');
      setAnswerValue('');
      document.body.style.overflow = 'auto';
      loadQuestions();
    } catch (error) {
      console.error('Failed to save question:', error);
      message.error('Failed to save question');
    }
  };

  // Handle delete question
  const handleDeleteQuestion = async (questionId: number) => {
    try {
      await questionApi.deleteQuestion({ id: questionId });
      message.success('Question deleted successfully');
      loadQuestions();
    } catch (error) {
      console.error('Failed to delete question:', error);
    }
  };

  // Open create modal
  const openCreateModal = () => {
    setEditingQuestion(null);
    form.resetFields();
    setContentValue('');
    setAnswerValue('');
    setModalVisible(true);
  };

  // Open edit modal
  const openEditModal = (question: any) => {
    setEditingQuestion(question);
    form.setFieldsValue({
      title: question.title,
      tags: parseTagsFromString(question.tags),
    });
    setContentValue(question.content || '');
    setAnswerValue(question.answer || '');
    setModalVisible(true);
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

  // Handle AI generation
  const handleAiGenerate = async (values: any) => {
    setAiGenerating(true);

    try {
      const response = await geminiApi.generateQuestions({
        questionBankId: values.questionBankId,
        questionCount: values.questionCount
      });

      if (response.code === 0) {
        const result = response.data;
        const successCount = result?.successCount || 0;
        const failureCount = result?.failureCount || 0;

        if (successCount > 0) {
          alert(`Successfully generated ${successCount} questions!`);
          loadQuestions(); // Refresh question list
        }

        if (failureCount > 0) {
          alert(`Failed to generate ${failureCount} questions`);
        }

        if (successCount === 0 && failureCount === 0) {
          alert('No questions were generated. Please try again.');
        }

        aiForm.resetFields();
      } else {
        alert('Generation failed. Please try again.');
      }
    } catch (error) {
      alert('Failed to generate questions. Please check your connection and try again.');
    } finally {
      setAiGenerating(false);
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      width: 300,
      render: (text: string) => (
        <div style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {text}
        </div>
      ),
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      key: 'tags',
      render: (tagsStr: string) => {
        const tags = parseTagsFromString(tagsStr);
        return (
          <div>
            {tags.map((tag, index) => (
              <Tag key={index} color="blue" style={{ marginBottom: 4 }}>
                {tag}
              </Tag>
            ))}
          </div>
        );
      },
    },
    {
      title: 'Create Time',
      dataIndex: 'createTime',
      key: 'createTime',
      render: (text: string) => new Date(text).toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => openEditModal(record)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Are you sure to delete this question?"
            onConfirm={() => handleDeleteQuestion(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <h2>Question Management</h2>
        </div>
        
        {/* Search Section */}
        <div style={{ marginBottom: 16 }}>
          <Space wrap>
            <Input
              placeholder="Search by ID"
              value={searchParams.id}
              onChange={(e) => setSearchParams(prev => ({ ...prev, id: e.target.value }))}
              style={{ width: 150 }}
            />
            <Input
              placeholder="Search by Title"
              value={searchParams.title}
              onChange={(e) => setSearchParams(prev => ({ ...prev, title: e.target.value }))}
              style={{ width: 200 }}
            />
            <Select
              mode="tags"
              placeholder="Search by Tags"
              value={searchParams.tags}
              onChange={(value) => setSearchParams(prev => ({ ...prev, tags: value }))}
              style={{ width: 200 }}
            />
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              Search
            </Button>
            <Button onClick={() => {
              setSearchParams({ id: '', title: '', tags: [] });
              setPagination(prev => ({ ...prev, current: 1 }));
              loadQuestions();
            }}>
              Reset
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
              Create Question
            </Button>
          </Space>
        </div>

        {/* AI Question Generation Section */}
        <Card
          style={{ marginBottom: 16, backgroundColor: '#fafafa' }}
          size="small"
        >
          <Collapse
            ghost
            defaultActiveKey={['ai-generation']}
            items={[
              {
                key: 'ai-generation',
                label: (
                  <span>
                    <RobotOutlined style={{ color: '#1890ff', marginRight: 8 }} />
                    <strong>AI Question Generation</strong>
                  </span>
                ),
                children: (
                  <div>
                    <Alert
                      message="Use AI to generate batches of questions. After clicking Generate button, the questions will be automatically add to the question bank within 1-2 minutes."
                      type="info"
                      showIcon
                      style={{ marginBottom: 16 }}
                    />

                    <Form
                      form={aiForm}
                      layout="inline"
                      onFinish={handleAiGenerate}
                      initialValues={{ questionCount: 5 }}
                    >
                      <Form.Item
                        name="questionBankId"
                        label="Question Bank"
                        rules={[{ required: true, message: 'Please select a question bank' }]}
                      >
                        <Select
                          placeholder="Select question bank"
                          style={{ width: 220 }}
                          showSearch
                          filterOption={(input, option) =>
                            (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                          }
                        >
                          {questionBanks.map((bank: any) => (
                            <Option key={bank.id} value={bank.id}>
                              {bank.title}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>

                      <Form.Item
                        name="questionCount"
                        label="Count"
                        rules={[
                          { required: true, message: 'Please enter count' },
                          { type: 'number', min: 1, max: 10, message: 'Must be 1-10' }
                        ]}
                      >
                        <InputNumber
                          min={1}
                          max={10}
                          style={{ width: 80 }}
                        />
                      </Form.Item>

                      <Form.Item>
                        <Button
                          type="primary"
                          htmlType="submit"
                          loading={aiGenerating}
                          disabled={aiGenerating}
                          icon={<RobotOutlined />}
                        >
                          {aiGenerating ? 'Generating...' : 'Generate'}
                        </Button>
                      </Form.Item>
                    </Form>
                  </div>
                )
              }
            ]}
          />
        </Card>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={questions}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          }}
          onChange={handleTableChange}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingQuestion ? 'Edit Question' : 'Create Question'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingQuestion(null);
          form.resetFields();
          setContentValue('');
          setAnswerValue('');
          // Fix scroll issue after modal close
          document.body.style.overflow = 'auto';
        }}
        footer={null}
        width={800}
        destroyOnClose={true}
        maskClosable={true}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveQuestion}
        >
          <Form.Item
            name="title"
            label="Title"
            rules={[
              { required: true, message: 'Please input title!' },
              { max: 256, message: 'Title must be less than 256 characters!' }
            ]}
          >
            <Input placeholder="Question title" />
          </Form.Item>

          <Form.Item
            name="tags"
            label="Tags"
          >
            <Select
              mode="tags"
              placeholder="Add tags"
              style={{ width: '100%' }}
            />
          </Form.Item>

          {!editingQuestion && (
            <Form.Item
              name="questionBankId"
              label="Question Bank"
              rules={[
                { required: true, message: 'Please select a question bank!' }
              ]}
            >
              <Select
                placeholder="Select question bank"
                style={{ width: '100%' }}
              >
                {questionBanks.map((bank: any) => (
                  <Option key={bank.id} value={bank.id}>
                    {bank.title}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}

          <Form.Item
            label="Content"
            required
          >
            <MDEditor
              value={contentValue}
              onChange={(val) => setContentValue(val || '')}
              preview="edit"
              height={300}
            />
          </Form.Item>

          <Form.Item
            label="Answer"
          >
            <MDEditor
              value={answerValue}
              onChange={(val) => setAnswerValue(val || '')}
              preview="edit"
              height={200}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingQuestion ? 'Update' : 'Create'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingQuestion(null);
                form.resetFields();
                setContentValue('');
                setAnswerValue('');
                // Fix scroll issue after modal close
                document.body.style.overflow = 'auto';
              }}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuestionManagement;
