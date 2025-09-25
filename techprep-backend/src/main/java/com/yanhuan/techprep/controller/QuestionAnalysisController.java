package com.yanhuan.techprep.controller;

import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.model.entity.Question;
import com.yanhuan.techprep.service.AiBasicService;
import com.yanhuan.techprep.service.QuestionService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

/**
 * Question AI Analysis Controller
 */
@Api(tags = "Question AI Analysis")
@RestController
@RequestMapping("/question")
@Slf4j
public class QuestionAnalysisController {

    @Autowired
    private AiBasicService geminiTestService;
    
    @Autowired
    private QuestionService questionService;

    /**
     * AI analysis of question
     */
    @ApiOperation(value = "AI Analysis of Question")
    @GetMapping("/{questionId}/ai-analysis")
    public BaseResponse<String> analyzeQuestion(
            @ApiParam(value = "Question ID", required = true)
            @PathVariable("questionId") Long questionId) {
        try {
            Question question = questionService.getById(questionId);
            if (question == null) {
                return ResultUtils.error(ErrorCode.NOT_FOUND_ERROR, "Question not found");
            }
            
            String questionContent = question.getContent();
            if (questionContent == null || questionContent.trim().isEmpty()) {
                return ResultUtils.error(ErrorCode.PARAMS_ERROR, "Question content is empty");
            }
            
            String analysis = geminiTestService.analyzeQuestion(questionContent);
            return ResultUtils.success(analysis);
        } catch (Exception e) {
            log.error("Question analysis failed for questionId: {}", questionId, e);
            return ResultUtils.error(ErrorCode.SYSTEM_ERROR, "Question analysis failed: " + e.getMessage());
        }
    }

    /**
     * Generate follow-up questions using AI
     */
    @ApiOperation(value = "Generate Follow-up Questions")
    @GetMapping("/{questionId}/follow-up-questions")
    public BaseResponse<String> generateFollowUpQuestions(
            @ApiParam(value = "Question ID", required = true)
            @PathVariable("questionId") Long questionId) {
        try {
            Question question = questionService.getById(questionId);
            if (question == null) {
                return ResultUtils.error(ErrorCode.NOT_FOUND_ERROR, "Question not found");
            }
            
            String questionContent = question.getContent();
            if (questionContent == null || questionContent.trim().isEmpty()) {
                return ResultUtils.error(ErrorCode.PARAMS_ERROR, "Question content is empty");
            }
            
            String followUpQuestions = geminiTestService.generateFollowUpQuestions(questionContent);
            return ResultUtils.success(followUpQuestions);
        } catch (Exception e) {
            log.error("Follow-up questions generation failed for questionId: {}", questionId, e);
            return ResultUtils.error(ErrorCode.SYSTEM_ERROR, "Follow-up questions generation failed: " + e.getMessage());
        }
    }
}