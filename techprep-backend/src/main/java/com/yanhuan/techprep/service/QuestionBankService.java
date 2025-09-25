package com.yanhuan.techprep.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yanhuan.techprep.model.dto.questionBank.QuestionBankQueryRequest;
import com.yanhuan.techprep.model.entity.QuestionBank;
import com.yanhuan.techprep.model.vo.QuestionBankVO;

import javax.servlet.http.HttpServletRequest;

public interface QuestionBankService extends BaseService<QuestionBank, QuestionBankQueryRequest, QuestionBankVO> {

    /**
     * Validate question bank data
     *
     * @param questionBank question bank entity
     * @param add          true for creation validation, false for update validation
     */
    void validQuestionBank(QuestionBank questionBank, boolean add);

    /**
     * Get query wrapper for question bank queries
     *
     * @param questionBankQueryRequest query request
     * @return query wrapper
     */
    QueryWrapper<QuestionBank> getQueryWrapper(QuestionBankQueryRequest questionBankQueryRequest);

    /**
     * Convert question bank entity to view object
     *
     * @param questionBank question bank entity
     * @param request      HTTP request
     * @return question bank view object
     */
    QuestionBankVO getQuestionBankVO(QuestionBank questionBank, HttpServletRequest request);

    /**
     * Convert question bank page to view object page
     *
     * @param questionBankPage question bank page
     * @param request          HTTP request
     * @return question bank view object page
     */
    Page<QuestionBankVO> getQuestionBankVOPage(Page<QuestionBank> questionBankPage, HttpServletRequest request);

    // Default implementations for BaseService interface to maintain compatibility
    @Override
    default void validateEntity(QuestionBank entity, boolean add) {
        validQuestionBank(entity, add);
    }

    @Override
    default QuestionBankVO getVO(QuestionBank entity, HttpServletRequest request) {
        return getQuestionBankVO(entity, request);
    }

    @Override
    default Page<QuestionBankVO> getVOPage(Page<QuestionBank> entityPage, HttpServletRequest request) {
        return getQuestionBankVOPage(entityPage, request);
    }

    @Override
    default Page<QuestionBank> listByPage(QuestionBankQueryRequest queryRequest) {
        long current = queryRequest.getCurrent();
        long size = queryRequest.getPageSize();
        return this.page(new Page<>(current, size), this.getQueryWrapper(queryRequest));
    }
}
