package com.yanhuan.techprep.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.yanhuan.techprep.annotation.AuthCheck;
import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.DeleteRequest;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.constant.UserConstant;
import com.yanhuan.techprep.exception.BusinessException;
import com.yanhuan.techprep.exception.ThrowUtils;
import com.yanhuan.techprep.model.dto.questionBankQuestion.QuestionBankQuestionAddRequest;
import com.yanhuan.techprep.model.dto.questionBankQuestion.QuestionBankQuestionQueryRequest;
import com.yanhuan.techprep.model.dto.questionBankQuestion.QuestionBankQuestionRemoveRequest;
import com.yanhuan.techprep.model.dto.questionBankQuestion.QuestionBankQuestionUpdateRequest;
import com.yanhuan.techprep.model.entity.QuestionBankQuestion;
import com.yanhuan.techprep.model.vo.QuestionBankQuestionVO;
import com.yanhuan.techprep.service.QuestionBankQuestionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/questionBankQuestion")
@Slf4j
public class QuestionBankQuestionController extends BaseController<
        QuestionBankQuestion,
        QuestionBankQuestionAddRequest,
        QuestionBankQuestionUpdateRequest,
        QuestionBankQuestionUpdateRequest,
        QuestionBankQuestionQueryRequest,
        QuestionBankQuestionVO,
        QuestionBankQuestionService
> {

    @Resource
    private QuestionBankQuestionService questionBankQuestionService;

    @Override
    protected QuestionBankQuestionService getService() {
        return questionBankQuestionService;
    }

    @Override
    protected Class<QuestionBankQuestion> getEntityClass() {
        return QuestionBankQuestion.class;
    }

    /**
     * Delete question bank question relation
     */
    @Override
    @PostMapping("/delete")
    public BaseResponse<Boolean> deleteEntity(@RequestBody DeleteRequest deleteRequest, HttpServletRequest request) {
        return super.deleteEntity(deleteRequest, request);
    }

    @Override
    @PostMapping("/edit")
    public BaseResponse<Boolean> editEntity(@RequestBody QuestionBankQuestionUpdateRequest editRequest, HttpServletRequest request) {
        throw new BusinessException(ErrorCode.OPERATION_ERROR, "Edit operation not supported for question bank question relations");
    }

    /**
     * Remove question bank question relation by questionBankId and questionId
     */
    @PostMapping("/remove")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> removeQuestionBankQuestion(
            @RequestBody QuestionBankQuestionRemoveRequest questionBankQuestionRemoveRequest
    ) {
        ThrowUtils.throwIf(questionBankQuestionRemoveRequest == null, ErrorCode.PARAMS_ERROR);
        Long questionBankId = questionBankQuestionRemoveRequest.getQuestionBankId();
        Long questionId = questionBankQuestionRemoveRequest.getQuestionId();
        ThrowUtils.throwIf(questionBankId == null || questionId == null, ErrorCode.PARAMS_ERROR);

        LambdaQueryWrapper<QuestionBankQuestion> lambdaQueryWrapper = Wrappers.lambdaQuery(QuestionBankQuestion.class)
                .eq(QuestionBankQuestion::getQuestionBankId, questionBankId)
                .eq(QuestionBankQuestion::getQuestionId, questionId);
        boolean result = questionBankQuestionService.remove(lambdaQueryWrapper);
        return ResultUtils.success(result);
    }
}