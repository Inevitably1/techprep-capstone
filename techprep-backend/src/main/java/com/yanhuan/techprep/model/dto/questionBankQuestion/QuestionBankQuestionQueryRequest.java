package com.yanhuan.techprep.model.dto.questionBankQuestion;

import com.yanhuan.techprep.common.PageRequest;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;

@EqualsAndHashCode(callSuper = true)
@Data
public class QuestionBankQuestionQueryRequest extends PageRequest implements Serializable {

    /**
     * id
     */
    private Long id;

    /**
     * id
     */
    private Long notId;

    /**
     * Question bank id
     */
    private Long questionBankId;

    /**
     * Question id
     */
    private Long questionId;

    /**
     * Creator user id
     */
    private Long userId;

    private static final long serialVersionUID = 1L;
}