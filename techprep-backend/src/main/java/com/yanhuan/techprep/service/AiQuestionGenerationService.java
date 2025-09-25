package com.yanhuan.techprep.service;

import cn.hutool.json.JSONArray;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.controller.AiQuestionGenerationController.GenerationResult;
import com.yanhuan.techprep.exception.BusinessException;
import com.yanhuan.techprep.exception.ThrowUtils;
import com.yanhuan.techprep.model.entity.Question;
import com.yanhuan.techprep.model.entity.QuestionBank;
import com.yanhuan.techprep.model.entity.QuestionBankQuestion;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.List;

/**
 * AI Question Generation Service
 */
@Service
@Slf4j
public class AiQuestionGenerationService {

    @Resource
    private AiBasicService geminiTestService;

    @Resource
    private QuestionService questionService;

    @Resource
    private QuestionBankService questionBankService;

    @Resource
    private QuestionBankQuestionService questionBankQuestionService;

    /**
     * Generate questions with AI and add to question bank
     */
    @Transactional
    public GenerationResult generateAndAddQuestions(Long questionBankId, Integer count, Long userId) {
        GenerationResult result = new GenerationResult();
        result.setTotalGenerated(count);
        result.setSuccessCount(0);
        result.setFailureCount(0);
        result.setErrorMessages(new ArrayList<>());
        result.setGeneratedQuestionIds(new ArrayList<>());

        try {
            // Get question bank information
            QuestionBank questionBank = questionBankService.getById(questionBankId);
            ThrowUtils.throwIf(questionBank == null, ErrorCode.NOT_FOUND_ERROR, "Question bank not found");

            String questionBankTitle = questionBank.getTitle();
            log.info("Generating {} questions for question bank: {}", count, questionBankTitle);

            // Generate questions with AI
            String generatedContent = generateQuestionsWithAI(count, questionBankTitle);

            // Parse AI generated content
            List<GeneratedQuestion> questions = parseGeneratedQuestions(generatedContent);

            // Save questions to database
            for (GeneratedQuestion genQuestion : questions) {
                try {
                    // Save question
                    Question question = createQuestionFromGenerated(genQuestion, userId);
                    boolean saveResult = questionService.save(question);

                    if (saveResult) {
                        // Create question bank relation
                        QuestionBankQuestion relation = new QuestionBankQuestion();
                        relation.setQuestionBankId(questionBankId);
                        relation.setQuestionId(question.getId());
                        relation.setUserId(userId);
                        questionBankQuestionService.save(relation);

                        result.getGeneratedQuestionIds().add(question.getId());
                        result.setSuccessCount(result.getSuccessCount() + 1);
                        log.info("Successfully saved question: {}", question.getTitle());
                    } else {
                        result.setFailureCount(result.getFailureCount() + 1);
                        result.getErrorMessages().add("Failed to save question: " + genQuestion.getTitle());
                    }
                } catch (Exception e) {
                    log.error("Failed to save individual question", e);
                    result.setFailureCount(result.getFailureCount() + 1);
                    result.getErrorMessages().add("Error saving question: " + e.getMessage());
                }
            }

        } catch (Exception e) {
            log.error("AI question generation failed", e);
            result.setFailureCount(count);
            result.getErrorMessages().add("AI generation failed: " + e.getMessage());
        }

        return result;
    }

    /**
     * Generate questions with AI based on question bank title
     */
    private String generateQuestionsWithAI(Integer count, String questionBankTitle) {
        String prompt = createQuestionGenerationPrompt(count, questionBankTitle);
        return geminiTestService.generateText(prompt);
    }

    /**
     * Create AI prompt for question generation
     */
    private String createQuestionGenerationPrompt(Integer count, String questionBankTitle) {
        return String.format(
            "You are an expert technical interview question generator. Generate exactly %d **conceptual technical interview questions** related to \"%s\".\n\n" +
            "Requirements:\n" +
            "1. Each question must be a **conceptual question** that tests understanding of technical concepts, NOT coding problems\n" +
            "2. Questions should be suitable for technical interviews\n" +
            "3. Each question must be unique and interview-appropriate\n" +
            "4. Provide answers in markdown format with 300-400 words each\n" +
            "5. Include exactly 2-3 relevant tags for each question\n" +
            "6. Answers should be comprehensive but concise, including code examples when helpful\n\n" +
            "Return requirements: Output JSON only—do not include any extra commentary.\n" +
            "If the \\\"answer\\\" field needs to include code, do not use triple backticks; " +
            "represent the backtick character as \\u" + "0060 instead.\n" +
            "**EXAMPLE FORMAT:**\n" +
            "Title: JavaScript Variable Hoisting\n" +
            "Content: Describe the concept of variable hoisting in JavaScript.\n" +
            "Tags: [\"JavaScript\",\"Scope\"]\n" +
            "Answer: **Variable hoisting** in JavaScript is a behavior in which *declarations* (but **not** initializations) are moved to the top of their scope...\n\n" +
            "Output format (use exactly this JSON structure):\n" +
            "{\n" +
            "  \"questions\": [\n" +
            "    {\n" +
            "      \"title\": \"Question title that summarizes the question content\",\n" +
            "      \"content\": \"Question asking to describe/explain the concept, one or two sentences. Within 25 words.\",\n" +
            "      \"answer\": \"Comprehensive explanation in markdown format (300-400 words) with code examples when helpful.\",\n" +
            "      \"tags\": [\"tag1\", \"tag2\", \"tag3\"]\n" +
            "    }\n" +
            "  ]\n" +
            "}\n" +
            "Generate exactly %d conceptual questions for \"%s\". Each answer should be 300-400 words:",
            count, questionBankTitle, count, questionBankTitle
        );
    }

    /**
     * Parse AI generated questions from JSON content
     */
    private List<GeneratedQuestion> parseGeneratedQuestions(String content) {
        try {
            String jsonContent = extractJsonFromContent(content);
            log.info("Extracted JSON content: {}", jsonContent);

            JSONObject jsonObj = JSONUtil.parseObj(jsonContent);
            JSONArray questionsArray = jsonObj.getJSONArray("questions");

            if (questionsArray == null || questionsArray.isEmpty()) {
                throw new BusinessException(ErrorCode.SYSTEM_ERROR, "No questions found in AI response");
            }

            List<GeneratedQuestion> questions = new ArrayList<>();
            for (int i = 0; i < questionsArray.size(); i++) {
                try {
                    JSONObject questionObj = questionsArray.getJSONObject(i);
                    GeneratedQuestion question = new GeneratedQuestion();

                    // Validate required fields
                    String title = questionObj.getStr("title");
                    String questionContent = questionObj.getStr("content");
                    String answer = questionObj.getStr("answer");

                    if (title == null || title.trim().isEmpty() ||
                        questionContent == null || questionContent.trim().isEmpty() ||
                        answer == null || answer.trim().isEmpty()) {
                        log.warn("Skipping question {} due to missing required fields", i);
                        continue;
                    }

                    question.setTitle(title.trim());
                    question.setContent(questionContent.trim());
                    question.setAnswer(answer.trim());

                    // Parse tags with fallback
                    JSONArray tagsArray = questionObj.getJSONArray("tags");
                    List<String> tags = new ArrayList<>();
                    if (tagsArray != null && !tagsArray.isEmpty()) {
                        for (int j = 0; j < tagsArray.size(); j++) {
                            String tag = tagsArray.getStr(j);
                            if (tag != null && !tag.trim().isEmpty()) {
                                tags.add(tag.trim());
                            }
                        }
                    }
                    // If no tags provided, use default based on title
                    if (tags.isEmpty()) {
                        tags.add("Technical");
                        tags.add("Interview");
                    }
                    question.setTags(tags);

                    questions.add(question);
                } catch (Exception e) {
                    log.error("Failed to parse individual question at index {}: {}", i, e.getMessage());
                    // Continue processing other questions
                }
            }

            if (questions.isEmpty()) {
                throw new BusinessException(ErrorCode.SYSTEM_ERROR, "No valid questions could be parsed from AI response");
            }

            log.info("Successfully parsed {} questions from AI response", questions.size());
            return questions;
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to parse AI generated content: {}", content, e);
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "Failed to parse AI generated questions: " + e.getMessage());
        }
    }

    /**
     * Extract JSON content from AI response
     */
    private String extractJsonFromContent(String content) {
        if (content == null || content.trim().isEmpty()) {
            throw new BusinessException(ErrorCode.SYSTEM_ERROR, "AI response is empty");
        }

        // Try to extract JSON from code block first
        int startIndex = content.indexOf("```json");
        int endIndex = content.lastIndexOf("```");

        if (startIndex != -1 && endIndex != -1 && endIndex > startIndex) {
            String extracted = content.substring(startIndex + 7, endIndex).trim();
            log.info("Extracted JSON from code block, length: {}", extracted.length());
            return extracted;
        }

        // If no code block, try to find JSON object boundaries
        int jsonStart = content.indexOf("{");
        int jsonEnd = content.lastIndexOf("}");

        if (jsonStart != -1 && jsonEnd != -1 && jsonEnd > jsonStart) {
            String extracted = content.substring(jsonStart, jsonEnd + 1).trim();
            log.info("Extracted JSON from object boundaries, length: {}", extracted.length());
            return extracted;
        }

        // Last resort: return trimmed content and let JSON parser handle it
        log.warn("Could not extract JSON from AI response, using full content");
        return content.trim();
    }

    /**
     * Create Question entity from generated question
     */
    private Question createQuestionFromGenerated(GeneratedQuestion generated, Long userId) {
        Question question = new Question();
        question.setTitle(generated.getTitle());
        question.setContent(generated.getContent());
        question.setAnswer(generated.getAnswer());
        question.setTags(JSONUtil.toJsonStr(generated.getTags()));
        question.setUserId(userId);
        return question;
    }

    /**
     * Internal data structure for generated questions
     */
    @Data
    private static class GeneratedQuestion {
        private String title;
        private String content;
        private String answer;
        private List<String> tags;
    }
}