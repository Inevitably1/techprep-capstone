package com.yanhuan.techprep.model.dto.questionBank;

import com.yanhuan.techprep.common.PageRequest;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;

@EqualsAndHashCode(callSuper = true)
@Data
public class QuestionBankQueryRequest extends PageRequest implements Serializable {

    /**
     * id
     */
    private Long id;

    /**
     * id
     */
    private Long notId;

    /**
     * Search text
     */
    private String searchText;

    /**
     * Title
     */
    private String title;

    /**
     * Description
     */
    private String description;

    /**
     * Picture
     */
    private String picture;

    /**
     * Creator user id
     */
    private Long userId;

    /**
     * Whether to query question list with association
     */
    private boolean needQueryQuestionList;

    private static final long serialVersionUID = 1L;
}