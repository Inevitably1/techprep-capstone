package com.yanhuan.techprep.model.dto.questionBank;

import lombok.Data;

import java.io.Serializable;

@Data
public class QuestionBankUpdateRequest implements Serializable {

    /**
     * id
     */
    private Long id;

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

    private static final long serialVersionUID = 1L;
}