package com.yanhuan.techprep.service;

import com.google.genai.Client;
import com.google.genai.ResponseStream;
import com.google.genai.types.GenerateContentResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.util.function.Consumer;

/**
 * Gemini AI Test Service
 */
@Service
@Slf4j
public class AiBasicService {

    private static final String MODEL_NAME = "gemini-2.5-pro";
    private static final long MAX_PDF_SIZE = 20 * 1024 * 1024; // 20MB

    @Autowired
    private Client geminiClient;
    
    @Autowired
    private PdfTextExtractorService pdfTextExtractorService;

    /**
     * Test basic text generation with Gemini API
     *
     * @param prompt The input prompt for AI generation
     * @return Generated text response
     */
    public String generateText(String prompt) {
        try {
            log.info("Generating text with prompt: {}", prompt);
            
            GenerateContentResponse response = geminiClient.models.generateContent(
                    MODEL_NAME,
                    prompt,
                    null
            );
            
            String generatedText = response.text();
            log.info("Successfully generated text response");
            
            return generatedText;
            
        } catch (Exception e) {
            log.error("Failed to generate text with Gemini API", e);
            throw new RuntimeException("Gemini API call failed: " + e.getMessage(), e);
        }
    }

    /**
     * Analyze PDF resume with job description using Gemini API with streaming response
     *
     * @param pdfFile The PDF resume file to analyze
     * @param jobDescription The target job description
     * @param onChunk Callback to handle each text chunk from the stream
     */
    public void analyzeResumeJobMatchStream(MultipartFile pdfFile, String jobDescription, Consumer<String> onChunk) {
        try {
            log.info("Starting streaming resume-job match analysis for file: {} (size: {} bytes)",
                     pdfFile.getOriginalFilename(), pdfFile.getSize());

            // Extract text content from PDF using local text extraction
            String extractedText = pdfTextExtractorService.extractTextFromPdf(pdfFile);
            log.info("Extracted {} characters from PDF for streaming analysis", extractedText.length());

            // Create analysis prompt for resume-job matching
            String analysisPrompt = createResumeJobMatchingPrompt(extractedText, jobDescription);

            try (ResponseStream<GenerateContentResponse> responseStream =
                 geminiClient.models.generateContentStream(MODEL_NAME, analysisPrompt, null)) {

                for (GenerateContentResponse response : responseStream) {
                    String text = response.text();
                    if (text != null && !text.trim().isEmpty()) {
                        onChunk.accept(text);
                    }
                }

                log.info("Completed streaming resume-job match analysis for file: {}", pdfFile.getOriginalFilename());
            }

        } catch (Exception e) {
            log.error("Failed to stream resume-job match analysis with Gemini API", e);
            throw new RuntimeException("Streaming resume-job matching analysis failed: " + e.getMessage(), e);
        }
    }

    /**
     * Create a specialized prompt for resume-job matching analysis
     */
    private String createResumeJobMatchingPrompt(String extractedText, String jobDescription) {
        return String.format(
            "As a professional HR consultant, analyze the match between this resume and target job.\n\n" +
            "**Resume Content:**\n%s\n\n" +
            "**Target Job Description:**\n%s\n\n" +
            "Please provide:\n\n" +
            "## Match Score: X/100\n" +
            "Brief explanation of the score.\n\n" +
            "## Strong Matches\n" +
            "- Key skills and experiences that align well\n" +
            "- Relevant background and qualifications\n\n" +
            "## Gaps & Weaknesses\n" +
            "- Missing skills or experiences\n" +
            "- Areas that need improvement\n\n" +
            "## Recommendations\n" +
            "- Specific skills to learn (priority order)\n" +
            "- Ways to strengthen the application\n" +
            "- Interview preparation suggestions\n\n" +
            "Keep analysis practical and actionable.",
            extractedText, jobDescription
        );
    }

    /**
     * Get Gemini client for other services
     */
    public Client getGeminiClient() {
        return geminiClient;
    }

    /**
     * Analyze question content using Gemini API
     *
     * @param questionContent The question content to analyze
     * @return AI-generated analysis of the question
     */
    public String analyzeQuestion(String questionContent) {
        try {
            log.info("Analyzing question with content length: {}", questionContent.length());
            
            String analysisPrompt = createQuestionAnalysisPrompt(questionContent);
            
            GenerateContentResponse response = geminiClient.models.generateContent(
                    MODEL_NAME,
                    analysisPrompt,
                    null
            );
            
            String analysis = response.text();
            log.info("Successfully generated question analysis");
            
            return analysis;
            
        } catch (Exception e) {
            log.error("Failed to analyze question with Gemini API", e);
            throw new RuntimeException("Question analysis failed: " + e.getMessage(), e);
        }
    }

    /**
     * Generate follow-up questions using Gemini API
     *
     * @param questionContent The question content to generate follow-ups for
     * @return AI-generated follow-up questions
     */
    public String generateFollowUpQuestions(String questionContent) {
        try {
            log.info("Generating follow-up questions for content length: {}", questionContent.length());
            
            String followUpPrompt = createFollowUpQuestionsPrompt(questionContent);
            
            GenerateContentResponse response = geminiClient.models.generateContent(
                    MODEL_NAME,
                    followUpPrompt,
                    null
            );
            
            String followUpQuestions = response.text();
            log.info("Successfully generated follow-up questions");
            
            return followUpQuestions;
            
        } catch (Exception e) {
            log.error("Failed to generate follow-up questions with Gemini API", e);
            throw new RuntimeException("Follow-up questions generation failed: " + e.getMessage(), e);
        }
    }

    /**
     * Create prompt for question analysis
     */
    private String createQuestionAnalysisPrompt(String questionContent) {
        return String.format(
            "You are an expert technical interview coach. Analyze this interview question to help candidates prepare effectively.\n\n" +
            "**Question:**\n%s\n\n" +
            "Provide comprehensive analysis in the following structure:\n\n" +
            "## What This Question Tests\n" +
            "Explain what technical skills and knowledge areas this question evaluates.\n\n" +
            "## Background Knowledge Required\n" +
            "Describe the core concepts and prerequisite knowledge needed to answer effectively.\n\n" +
            "## Analysis & Solution Approach\n" +
            "Provide detailed explanation of key concepts and solution strategies.\n\n" +
            "## Common Mistakes & Pitfalls\n" +
            "Highlight typical errors candidates make and misconceptions to avoid.\n\n" +
            "## Answer Framework\n" +
            "Provide a structured template for answering this question effectively.\n\n" +
            "Keep analysis practical and interview-focused. Use clear, professional English.",
            questionContent
        );
    }

    /**
     * Create prompt for follow-up questions generation
     */
    private String createFollowUpQuestionsPrompt(String questionContent) {
        return String.format(
            "You are an expert technical interviewer and career coach AI. Your task is to generate a list of 5 potential follow-up questions and hints based on a primary technical interview question. These follow-up questions should explore related concepts, test for deeper understanding, and probe the candidate's practical experience.\n\n" +
            "The primary question is:\n" +
            "\"%s\"\n\n" +
            "Please generate the response following these strict rules:\n" +
            "1. The entire output must be in English.\n" +
            "2. Begin the response with the exact phrase: `The interviewer might further ask:`\n" +
            "3. Provide exactly 5 follow-up questions and hints.\n" +
            "4. For each of the 5 follow-up questions and hints, write the question first. Then on a completely new line, start with a bullet point (`·`), a single space, and then a bolded `**Hint:**` followed by a concise, actionable tip.\n\n" +
            "Reply in markdown format with nice and appropriate formats. There should be a serial number before the question, and the hint should not be on the same line as the question.",
            questionContent
        );
    }
}