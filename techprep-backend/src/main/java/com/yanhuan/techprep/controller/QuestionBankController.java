package com.yanhuan.techprep.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yanhuan.techprep.annotation.AuthCheck;
import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.DeleteRequest;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.constant.UserConstant;
import com.yanhuan.techprep.exception.BusinessException;
import com.yanhuan.techprep.exception.ThrowUtils;
import com.yanhuan.techprep.model.dto.question.QuestionQueryRequest;
import com.yanhuan.techprep.model.dto.questionBank.QuestionBankAddRequest;
import com.yanhuan.techprep.model.dto.questionBank.QuestionBankEditRequest;
import com.yanhuan.techprep.model.dto.questionBank.QuestionBankQueryRequest;
import com.yanhuan.techprep.model.dto.questionBank.QuestionBankUpdateRequest;
import com.yanhuan.techprep.model.entity.Question;
import com.yanhuan.techprep.model.entity.QuestionBank;
import com.yanhuan.techprep.model.entity.User;
import com.yanhuan.techprep.model.vo.QuestionBankVO;
import com.yanhuan.techprep.model.vo.QuestionVO;
import com.yanhuan.techprep.service.QuestionBankService;
import com.yanhuan.techprep.service.QuestionService;
import com.yanhuan.techprep.service.UserService;
import com.yanhuan.techprep.utils.ControllerUtils;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/questionBank")
@Slf4j
public class QuestionBankController {

    @Resource
    private QuestionBankService questionBankService;

    @Resource
    private QuestionService questionService;

    @Resource
    private UserService userService;


    /**
     * Create question bank
     *
     * @param questionBankAddRequest add request
     * @param request HTTP request
     * @return question bank ID
     */
    @PostMapping("/add")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Long> addQuestionBank(@RequestBody QuestionBankAddRequest questionBankAddRequest, HttpServletRequest request) {
        ControllerUtils.validateRequest(questionBankAddRequest, false);

        // Convert request to entity
        QuestionBank questionBank = ControllerUtils.convertToEntity(questionBankAddRequest, QuestionBank.class);

        // Set default picture if not provided
        if (StringUtils.isBlank(questionBank.getPicture())) {
            questionBank.setPicture("https://cdn.simpleicons.org/bookstack/007bff");
        }

        // Data validation
        questionBankService.validQuestionBank(questionBank, true);

        // Set creator information
        User loginUser = userService.getLoginUser(request);
        questionBank.setUserId(loginUser.getId());

        // Save to database
        boolean result = questionBankService.save(questionBank);
        ControllerUtils.validateOperationResult(result);

        // Return the new data id
        return ResultUtils.success(questionBank.getId());
    }

    /**
     * Delete question bank
     *
     * @param deleteRequest delete request
     * @param request HTTP request
     * @return success status
     */
    @PostMapping("/delete")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> deleteQuestionBank(@RequestBody DeleteRequest deleteRequest, HttpServletRequest request) {
        ControllerUtils.validateDeleteRequest(deleteRequest);

        User currentUser = userService.getLoginUser(request);
        long id = deleteRequest.getId();

        // Check if exists
        QuestionBank oldQuestionBank = ControllerUtils.requireEntityExists(id, questionBankService);

        // Check permissions: only creator or admin can delete
        if (!ControllerUtils.hasPermission(oldQuestionBank.getUserId(), currentUser, userService, request)) {
            throw new BusinessException(ErrorCode.NO_AUTH_ERROR);
        }

        // Delete from database
        boolean result = questionBankService.removeById(id);
        ControllerUtils.validateOperationResult(result);

        return ResultUtils.success(true);
    }

    /**
     * Update question bank (admin only)
     *
     * @param questionBankUpdateRequest update request
     * @return success status
     */
    @PostMapping("/update")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> updateQuestionBank(@RequestBody QuestionBankUpdateRequest questionBankUpdateRequest) {
        ControllerUtils.validateRequest(questionBankUpdateRequest, true);

        // Convert request to entity
        QuestionBank questionBank = ControllerUtils.convertToEntity(questionBankUpdateRequest, QuestionBank.class);

        // Data validation
        questionBankService.validQuestionBank(questionBank, false);

        // Check if exists
        long id = questionBankUpdateRequest.getId();
        ControllerUtils.requireEntityExists(id, questionBankService);

        // Update database
        boolean result = questionBankService.updateById(questionBank);
        ControllerUtils.validateOperationResult(result);

        return ResultUtils.success(true);
    }

    /**
     * Get question bank by id (VO)
     * PRESERVED AS-IS - Special logic with needQueryQuestionList support
     *
     * @param questionBankQueryRequest query request
     * @param request HTTP request
     * @return question bank VO
     */
    @GetMapping("/get/vo")
    public BaseResponse<QuestionBankVO> getQuestionBankVOById(QuestionBankQueryRequest questionBankQueryRequest, HttpServletRequest request) {
        ThrowUtils.throwIf(questionBankQueryRequest == null, ErrorCode.PARAMS_ERROR);
        Long id = questionBankQueryRequest.getId();
        ThrowUtils.throwIf(id <= 0, ErrorCode.PARAMS_ERROR);
        // Query database
        QuestionBank questionBank = questionBankService.getById(id);
        ThrowUtils.throwIf(questionBank == null, ErrorCode.NOT_FOUND_ERROR);
        // Query question bank VO
        QuestionBankVO questionBankVO = questionBankService.getQuestionBankVO(questionBank, request);
        // Whether to query related question list
        boolean needQueryQuestionList = questionBankQueryRequest.isNeedQueryQuestionList();
        if (needQueryQuestionList) {
            QuestionQueryRequest questionQueryRequest = new QuestionQueryRequest();
            questionQueryRequest.setQuestionBankId(id);
            // Can support more question search parameters as needed, such as pagination
            questionQueryRequest.setPageSize(questionBankQueryRequest.getPageSize());
            questionQueryRequest.setCurrent(questionBankQueryRequest.getCurrent());
            Page<Question> questionPage = questionService.listQuestionByPage(questionQueryRequest);
            Page<QuestionVO> questionVOPage = questionService.getQuestionVOPage(questionPage, request);
            questionBankVO.setQuestionPage(questionVOPage);
        }
        // Get VO
        return ResultUtils.success(questionBankVO);
    }

    /**
     * Get question bank list by page (admin only)
     * PRESERVED AS-IS - Simple and safe
     *
     * @param questionBankQueryRequest query request
     * @return question bank page
     */
    @PostMapping("/list/page")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Page<QuestionBank>> listQuestionBankByPage(@RequestBody QuestionBankQueryRequest questionBankQueryRequest) {
        long current = questionBankQueryRequest.getCurrent();
        long size = questionBankQueryRequest.getPageSize();
        // Query database
        Page<QuestionBank> questionBankPage = questionBankService.page(new Page<>(current, size),
                questionBankService.getQueryWrapper(questionBankQueryRequest));
        return ResultUtils.success(questionBankPage);
    }

    /**
     * Get question bank list by page (VO)
     * PRESERVED AS-IS - Simple and safe
     *
     * @param questionBankQueryRequest query request
     * @param request HTTP request
     * @return question bank VO page
     */
    @PostMapping("/list/page/vo")
    public BaseResponse<Page<QuestionBankVO>> listQuestionBankVOByPage(@RequestBody QuestionBankQueryRequest questionBankQueryRequest,
                                                                       HttpServletRequest request) {
        long current = questionBankQueryRequest.getCurrent();
        long size = questionBankQueryRequest.getPageSize();
        // Limit crawlers
        ThrowUtils.throwIf(size > 200, ErrorCode.PARAMS_ERROR);
        // Query database
        Page<QuestionBank> questionBankPage = questionBankService.page(new Page<>(current, size),
                questionBankService.getQueryWrapper(questionBankQueryRequest));
        // Get VO
        return ResultUtils.success(questionBankService.getQuestionBankVOPage(questionBankPage, request));
    }

    /**
     * Get current user's question bank list by page
     * PRESERVED AS-IS - Simple and safe
     *
     * @param questionBankQueryRequest query request
     * @param request HTTP request
     * @return user's question bank VO page
     */
    @PostMapping("/my/list/page/vo")
    public BaseResponse<Page<QuestionBankVO>> listMyQuestionBankVOByPage(@RequestBody QuestionBankQueryRequest questionBankQueryRequest,
                                                                         HttpServletRequest request) {
        ThrowUtils.throwIf(questionBankQueryRequest == null, ErrorCode.PARAMS_ERROR);
        // Add query condition, only query current user's data
        User loginUser = userService.getLoginUser(request);
        questionBankQueryRequest.setUserId(loginUser.getId());
        long current = questionBankQueryRequest.getCurrent();
        long size = questionBankQueryRequest.getPageSize();
        // Limit crawlers
        ThrowUtils.throwIf(size > 20, ErrorCode.PARAMS_ERROR);
        // Query database
        Page<QuestionBank> questionBankPage = questionBankService.page(new Page<>(current, size),
                questionBankService.getQueryWrapper(questionBankQueryRequest));
        // Get VO
        return ResultUtils.success(questionBankService.getQuestionBankVOPage(questionBankPage, request));
    }

    /**
     * Edit question bank (for users)
     *
     * @param questionBankEditRequest edit request
     * @param request HTTP request
     * @return success status
     */
    @PostMapping("/edit")
    @AuthCheck(mustRole = UserConstant.ADMIN_ROLE)
    public BaseResponse<Boolean> editQuestionBank(@RequestBody QuestionBankEditRequest questionBankEditRequest, HttpServletRequest request) {
        ControllerUtils.validateRequest(questionBankEditRequest, true);

        // Convert request to entity
        QuestionBank questionBank = ControllerUtils.convertToEntity(questionBankEditRequest, QuestionBank.class);

        // Data validation
        questionBankService.validQuestionBank(questionBank, false);

        User loginUser = userService.getLoginUser(request);
        long id = questionBankEditRequest.getId();

        // Check if exists
        QuestionBank oldQuestionBank = ControllerUtils.requireEntityExists(id, questionBankService);

        // Check permissions: only creator or admin can edit
        if (!ControllerUtils.hasPermission(oldQuestionBank.getUserId(), loginUser, userService, request)) {
            throw new BusinessException(ErrorCode.NO_AUTH_ERROR);
        }

        // Update database
        boolean result = questionBankService.updateById(questionBank);
        ControllerUtils.validateOperationResult(result);

        return ResultUtils.success(true);
    }

    // endregion
}
