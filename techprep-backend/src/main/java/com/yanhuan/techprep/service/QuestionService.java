package com.yanhuan.techprep.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yanhuan.techprep.model.dto.question.QuestionQueryRequest;
import com.yanhuan.techprep.model.entity.Question;
import com.yanhuan.techprep.model.vo.QuestionVO;

import javax.servlet.http.HttpServletRequest;

public interface QuestionService extends BaseService<Question, QuestionQueryRequest, QuestionVO> {

    /**
     * Validate question data
     *
     * @param question question entity
     * @param add      true for creation validation, false for update validation
     */
    void validQuestion(Question question, boolean add);

    /**
     * Get query wrapper for question queries
     *
     * @param questionQueryRequest query request
     * @return query wrapper
     */
    QueryWrapper<Question> getQueryWrapper(QuestionQueryRequest questionQueryRequest);

    /**
     * Convert question entity to view object
     *
     * @param question question entity
     * @param request  HTTP request
     * @return question view object
     */
    QuestionVO getQuestionVO(Question question, HttpServletRequest request);

    /**
     * Convert question page to view object page
     *
     * @param questionPage question page
     * @param request      HTTP request
     * @return question view object page
     */
    Page<QuestionVO> getQuestionVOPage(Page<Question> questionPage, HttpServletRequest request);

    /**
     * Get question list by page with query conditions
     *
     * @param questionQueryRequest query request
     * @return question page
     */
    Page<Question> listQuestionByPage(QuestionQueryRequest questionQueryRequest);

    // Default implementations for BaseService interface to maintain compatibility
    @Override
    default void validateEntity(Question entity, boolean add) {
        validQuestion(entity, add);
    }

    @Override
    default QuestionVO getVO(Question entity, HttpServletRequest request) {
        return getQuestionVO(entity, request);
    }

    @Override
    default Page<QuestionVO> getVOPage(Page<Question> entityPage, HttpServletRequest request) {
        return getQuestionVOPage(entityPage, request);
    }

    @Override
    default Page<Question> listByPage(QuestionQueryRequest queryRequest) {
        return listQuestionByPage(queryRequest);
    }
}
