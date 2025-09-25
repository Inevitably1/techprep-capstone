package com.yanhuan.techprep.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.yanhuan.techprep.mapper.ConversationMapper;
import com.yanhuan.techprep.model.entity.Conversation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

@Service
@Slf4j
public class ConversationService {

    @Autowired
    private ConversationMapper conversationMapper;

    /**
     * Get all conversations for a user
     */
    public List<Conversation> getUserConversations(Long userId) {
        return conversationMapper.selectList(
            new QueryWrapper<Conversation>()
                .eq("userId", userId)
                .eq("isDelete", 0)
                .orderByDesc("lastMessageTime")
        );
    }

    /**
     * Create a new conversation
     */
    @Transactional
    public Conversation createNewConversation(Long userId, String title) {
        Conversation conversation = new Conversation();
        conversation.setUserId(userId);
        conversation.setTitle(title != null ? title : "New Conversation");
        conversation.setLastMessageTime(new Date());
        
        conversationMapper.insert(conversation);
        log.info("Created new conversation for user: {} with title: {}", userId, conversation.getTitle());
        
        return conversation;
    }

    /**
     * Update conversation title
     */
    @Transactional
    public void updateConversationTitle(Long conversationId, String title) {
        Conversation conversation = new Conversation();
        conversation.setId(conversationId);
        conversation.setTitle(title);
        
        conversationMapper.updateById(conversation);
        log.info("Updated conversation title: {} for conversation: {}", title, conversationId);
    }

    /**
     * Update last message time
     */
    @Transactional
    public void updateLastMessageTime(Long conversationId) {
        Conversation conversation = new Conversation();
        conversation.setId(conversationId);
        conversation.setLastMessageTime(new Date());
        
        conversationMapper.updateById(conversation);
        log.info("Updated last message time for conversation: {}", conversationId);
    }

    /**
     * Delete a conversation
     */
    @Transactional
    public void deleteConversation(Long conversationId) {
        conversationMapper.deleteById(conversationId);
        log.info("Deleted conversation: {}", conversationId);
    }

    /**
     * Get conversation by ID
     */
    public Conversation getConversationById(Long conversationId) {
        return conversationMapper.selectById(conversationId);
    }

    /**
     * Check if user owns the conversation
     */
    public boolean isUserOwnConversation(Long userId, Long conversationId) {
        Conversation conversation = conversationMapper.selectOne(
            new QueryWrapper<Conversation>()
                .eq("id", conversationId)
                .eq("userId", userId)
                .eq("isDelete", 0)
        );
        return conversation != null;
    }
}