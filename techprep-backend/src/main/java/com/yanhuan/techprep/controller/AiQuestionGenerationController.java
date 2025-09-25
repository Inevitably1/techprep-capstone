package com.yanhuan.techprep.controller;

import com.yanhuan.techprep.annotation.AuthCheck;
import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.constant.UserConstant;
import com.yanhuan.techprep.exception.ThrowUtils;
import com.yanhuan.techprep.model.entity.User;
import com.yanhuan.techprep.service.AiQuestionGenerationService;
import com.yanhuan.techprep.service.UserService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;
import java.io.Serializable;
import java.util.List;

/**
 * AI Question Generation Controller
 */
@Api(tags = "AI Question Generation")
@RestController
@RequestMapping("/admin/ai-question-generation")
@Slf4j
public class AiQuestionGenerationController {

    @Resource
    private AiQuestionGenerationService aiQuestionGenerationService;

    @Resource
    private UserService userService;

    /**
     * Generate questions with AI and add to question bank
     */
    @ApiOperation(value = "Generate Questions with AI and Add to Question Bank")
    @PostMapping("/generate")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<GenerationResult> generateQuestions(
            @ApiParam(value = "Generation request", required = true)
            @RequestBody GenerationRequest request,
            HttpServletRequest httpRequest) {

        // Validate parameters
        ThrowUtils.throwIf(request == null, ErrorCode.PARAMS_ERROR);
        ThrowUtils.throwIf(request.getQuestionBankId() == null, ErrorCode.PARAMS_ERROR, "Question bank ID is required");
        ThrowUtils.throwIf(request.getQuestionCount() == null || request.getQuestionCount() <= 0 || request.getQuestionCount() > 10,
                ErrorCode.PARAMS_ERROR, "Question count must be between 1 and 10");

        User loginUser = userService.getLoginUser(httpRequest);

        try {
            GenerationResult result = aiQuestionGenerationService.generateAndAddQuestions(
                    request.getQuestionBankId(),
                    request.getQuestionCount(),
                    loginUser.getId()
            );
            return ResultUtils.success(result);
        } catch (Exception e) {
            log.error("AI question generation failed", e);
            return ResultUtils.error(ErrorCode.SYSTEM_ERROR, "AI question generation failed: " + e.getMessage());
        }
    }

    /**
     * Generation request DTO
     */
    @Data
    public static class GenerationRequest implements Serializable {
        private Long questionBankId;
        private Integer questionCount;
        private static final long serialVersionUID = 1L;
    }

    /**
     * Generation result DTO
     */
    @Data
    public static class GenerationResult implements Serializable {
        private Integer totalGenerated;
        private Integer successCount;
        private Integer failureCount;
        private List<String> errorMessages;
        private List<Long> generatedQuestionIds;
        private static final long serialVersionUID = 1L;
    }
}