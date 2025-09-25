package com.yanhuan.techprep.model.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.util.Date;

@TableName(value = "chat_message")
@Data
public class ChatMessage implements Serializable {

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    /**
     * User ID
     */
    private Long userId;

    /**
     * Conversation ID
     */
    private Long conversationId;

    /**
     * Message content
     */
    private String message;

    /**
     * Is user message (1=user, 0=AI)
     */
    private Boolean isUserMessage;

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