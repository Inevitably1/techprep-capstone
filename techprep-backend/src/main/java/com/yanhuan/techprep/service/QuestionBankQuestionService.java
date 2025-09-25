package com.yanhuan.techprep.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yanhuan.techprep.model.dto.questionBankQuestion.QuestionBankQuestionQueryRequest;
import com.yanhuan.techprep.model.entity.QuestionBankQuestion;
import com.yanhuan.techprep.model.vo.QuestionBankQuestionVO;

import javax.servlet.http.HttpServletRequest;

public interface QuestionBankQuestionService extends BaseService<QuestionBankQuestion, QuestionBankQuestionQueryRequest, QuestionBankQuestionVO> {

    void validQuestionBankQuestion(QuestionBankQuestion questionBankQuestion, boolean add);

    QueryWrapper<QuestionBankQuestion> getQueryWrapper(QuestionBankQuestionQueryRequest questionBankQuestionQueryRequest);

    QuestionBankQuestionVO getQuestionBankQuestionVO(QuestionBankQuestion questionBankQuestion, HttpServletRequest request);

    Page<QuestionBankQuestionVO> getQuestionBankQuestionVOPage(Page<QuestionBankQuestion> questionBankQuestionPage, HttpServletRequest request);

    @Override
    default void validateEntity(QuestionBankQuestion entity, boolean add) {
        validQuestionBankQuestion(entity, add);
    }

    @Override
    default QuestionBankQuestionVO getVO(QuestionBankQuestion entity, HttpServletRequest request) {
        return getQuestionBankQuestionVO(entity, request);
    }

    @Override
    default Page<QuestionBankQuestionVO> getVOPage(Page<QuestionBankQuestion> entityPage, HttpServletRequest request) {
        return getQuestionBankQuestionVOPage(entityPage, request);
    }

    @Override
    default Page<QuestionBankQuestion> listByPage(QuestionBankQuestionQueryRequest queryRequest) {
        long current = queryRequest.getCurrent();
        long size = queryRequest.getPageSize();
        return this.page(new Page<>(current, size), this.getQueryWrapper(queryRequest));
    }
}
