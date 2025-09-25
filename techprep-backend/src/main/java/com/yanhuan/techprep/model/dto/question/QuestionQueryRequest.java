package com.yanhuan.techprep.model.dto.question;

import com.yanhuan.techprep.common.PageRequest;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serializable;
import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Data
public class QuestionQueryRequest extends PageRequest implements Serializable {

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
     * Content
     */
    private String content;

    /**
     * Tag list
     */
    private List<String> tags;

    /**
     * Recommended answer
     */
    private String answer;

    /**
     * Question bank id
     */
    private Long questionBankId;

    /**
     * Creator user id
     */
    private Long userId;

    private static final long serialVersionUID = 1L;
}