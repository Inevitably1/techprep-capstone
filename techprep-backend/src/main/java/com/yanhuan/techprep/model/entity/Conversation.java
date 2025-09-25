package com.yanhuan.techprep.model.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.util.Date;

@TableName(value = "conversation")
@Data
public class Conversation implements Serializable {

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    /**
     * User ID
     */
    private Long userId;

    /**
     * Conversation title
     */
    private String title;

    /**
     * Last message time
     */
    private Date lastMessageTime;

    /**
     * Create time
     */
    private Date createTime;

    /**
     * Update time
     */
    private Date updateTime;

    /**
     * Is deleted
     */
    @TableLogic
    private Integer isDelete;

    @TableField(exist = false)
    private static final long serialVersionUID = 1L;
}