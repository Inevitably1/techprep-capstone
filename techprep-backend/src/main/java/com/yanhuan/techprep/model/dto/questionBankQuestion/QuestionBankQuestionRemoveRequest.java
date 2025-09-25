package com.yanhuan.techprep.model.dto.questionBankQuestion;

import lombok.Data;

import java.io.Serializable;

@Data
public class QuestionBankQuestionRemoveRequest implements Serializable {
    /**
     * Question bank id
     */
    private Long questionBankId;

    /**
     * Question id
     */
    private Long questionId;

    private static final long serialVersionUID = 1L;
}