import React, { useState } from 'react';
import { Card, Upload, Button, Typography, Alert, Spin, message, Input } from 'antd';
import { InboxOutlined, FileTextOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd';
import MDEditor from '@uiw/react-md-editor';
import { geminiApi } from '../../services/geminiApi';

const { Title, Paragraph } = Typography;
const { Dragger } = Upload;
const { TextArea } = Input;

const ResumeAnalysis: React.FC = () => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [jobDescription, setJobDescription] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  const [error, setError] = useState<string>('');

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: '.pdf',
    fileList,
    beforeUpload: (file) => {
      const isPDF = file.type === 'application/pdf';
      if (!isPDF) {
        message.error('You can only upload PDF files!');
        return false;
      }
      
      const isLt20M = file.size / 1024 / 1024 < 20;
      if (!isLt20M) {
        message.error('PDF file must be smaller than 20MB!');
        return false;
      }

      setFileList([file]);
      setAnalysis('');
      setError('');
      return false; // Prevent automatic upload
    },
    onRemove: () => {
      setFileList([]);
      setAnalysis('');
      setError('');
    },
  };

  const handleAnalyze = async () => {
    if (fileList.length === 0) {
      message.warning('Please select a resume PDF file first');
      return;
    }

    if (!jobDescription.trim()) {
      message.warning('Please provide the target job description');
      return;
    }

    const uploadFile = fileList[0];
    const file = uploadFile.originFileObj || uploadFile as any;
    
    if (!file) {
      message.error('Unable to access the uploaded file');
      return;
    }

    setAnalyzing(true);
    setError('');
    setAnalysis('');

    try {
      // Use streaming API for resume-job matching
      await geminiApi.analyzeResumeJobMatchStream(file, jobDescription.trim(), (chunk: string) => {
        setAnalysis(prev => prev + chunk);
      });
      
      message.success('Resume analysis completed successfully');
    } catch (err: any) {
      console.error('Resume analysis error:', err);
      const errorMessage = err.message || 'Resume analysis failed';
      setError(errorMessage);
      message.error('Resume analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Title level={2}>
        <FileTextOutlined /> AI Resume Analysis
      </Title>
      <Paragraph type="secondary">
        Upload your resume and target job description for AI-powered matching analysis.
      </Paragraph>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Resume Upload Section */}
        <Card title="Upload Resume" size="small">
          <Dragger {...uploadProps} style={{ marginBottom: '16px' }}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Click or drag resume PDF file to this area</p>
            <p className="ant-upload-hint">
              Support for single PDF upload. File size limit: 20MB
            </p>
          </Dragger>
        </Card>

        {/* Job Description Section */}
        <Card title="Target Job Description" size="small">
          <TextArea
            placeholder="Paste the target job description here...

Example:
Senior Frontend Developer
Requirements:
- React, TypeScript, Node.js
- 3+ years experience
- Redux, GraphQL preferred
- Strong problem-solving skills"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={8}
            style={{ marginBottom: '16px' }}
          />
        </Card>
      </div>

      {/* Analyze Button */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <Button
          type="primary"
          size="large"
          onClick={handleAnalyze}
          loading={analyzing}
          disabled={fileList.length === 0 || !jobDescription.trim()}
          style={{ minWidth: '200px' }}
        >
          {analyzing ? 'Analyzing Resume Match...' : 'Analyze Resume Match'}
        </Button>
      </div>

      {/* Analysis Results Section */}
      <Card title="Analysis Results" size="small">
        {analyzing && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
              <Spin size="small" style={{ marginRight: '8px' }} />
              <span style={{ color: '#666' }}>
                AI is analyzing resume-job matching...
              </span>
            </div>
            {analysis && (
              <div data-color-mode="light">
                <MDEditor.Markdown 
                  source={analysis} 
                  style={{ 
                    background: 'transparent',
                    padding: '16px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                  }}
                />
              </div>
            )}
          </div>
        )}

        {error && !analyzing && (
          <Alert
            message="Analysis Error"
            description={error}
            type="error"
            showIcon
          />
        )}

        {analysis && !analyzing && (
          <div>
            <Alert
              message="Resume Analysis Complete"
              description="Below is the AI-generated resume-job matching analysis."
              type="success"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <div data-color-mode="light">
              <MDEditor.Markdown 
                source={analysis || 'No analysis available'} 
                style={{ 
                  background: 'transparent',
                  padding: '16px',
                  maxHeight: '500px',
                  overflowY: 'auto',
                }}
              />
            </div>
          </div>
        )}

        {!analyzing && !analysis && !error && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            Upload a resume PDF and provide job description to see the AI matching analysis results here.
          </div>
        )}
      </Card>
    </div>
  );
};

export default ResumeAnalysis;