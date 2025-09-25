package com.yanhuan.techprep.controller;

import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.model.entity.Conversation;
import com.yanhuan.techprep.model.entity.User;
import com.yanhuan.techprep.service.ConversationService;
import com.yanhuan.techprep.service.UserService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.List;

@Api(tags = "Conversation Management")
@RestController
@RequestMapping("/conversation")
@Slf4j
public class ConversationController {

    @Autowired
    private ConversationService conversationService;
    
    @Autowired
    private UserService userService;

    /**
     * Get all conversations for current user
     */
    @ApiOperation(value = "Get User Conversations")
    @GetMapping("/list")
    public BaseResponse<List<Conversation>> getUserConversations(HttpServletRequest request) {
        try {
            User currentUser = userService.getLoginUser(request);
            List<Conversation> conversations = conversationService.getUserConversations(currentUser.getId());
            return ResultUtils.success(conversations);
        } catch (Exception e) {
            log.error("Failed to get user conversations", e);
            return ResultUtils.error(ErrorCode.NOT_LOGIN_ERROR, "Please login first");
        }
    }

    /**
     * Create a new conversation
     */
    @ApiOperation(value = "Create New Conversation")
    @PostMapping("/create")
    public BaseResponse<Conversation> createNewConversation(
            @ApiParam(value = "Conversation title", required = false)
            @RequestParam(value = "title", required = false) String title,
            HttpServletRequest request) {
        try {
            User currentUser = userService.getLoginUser(request);
            Conversation conversation = conversationService.createNewConversation(currentUser.getId(), title);
            return ResultUtils.success(conversation);
        } catch (Exception e) {
            log.error("Failed to create new conversation", e);
            return ResultUtils.error(ErrorCode.NOT_LOGIN_ERROR, "Please login first");
        }
    }

    /**
     * Update conversation title
     */
    @ApiOperation(value = "Update Conversation Title")
    @PutMapping("/{conversationId}/title")
    public BaseResponse<String> updateConversationTitle(
            @ApiParam(value = "Conversation ID", required = true)
            @PathVariable("conversationId") Long conversationId,
            @ApiParam(value = "New title", required = true)
            @RequestParam("title") String title,
            HttpServletRequest request) {
        try {
            User currentUser = userService.getLoginUser(request);
            
            // Verify user owns the conversation
            if (!conversationService.isUserOwnConversation(currentUser.getId(), conversationId)) {
                return ResultUtils.error(ErrorCode.NO_AUTH_ERROR, "You can only update your own conversations");
            }
            
            conversationService.updateConversationTitle(conversationId, title);
            return ResultUtils.success("Conversation title updated successfully");
        } catch (Exception e) {
            log.error("Failed to update conversation title", e);
            return ResultUtils.error(ErrorCode.SYSTEM_ERROR, "Failed to update conversation title");
        }
    }

    /**
     * Delete a conversation
     */
    @ApiOperation(value = "Delete Conversation")
    @DeleteMapping("/{conversationId}")
    public BaseResponse<String> deleteConversation(
            @ApiParam(value = "Conversation ID", required = true)
            @PathVariable("conversationId") Long conversationId,
            HttpServletRequest request) {
        try {
            User currentUser = userService.getLoginUser(request);
            
            // Verify user owns the conversation
            if (!conversationService.isUserOwnConversation(currentUser.getId(), conversationId)) {
                return ResultUtils.error(ErrorCode.NO_AUTH_ERROR, "You can only delete your own conversations");
            }
            
            conversationService.deleteConversation(conversationId);
            return ResultUtils.success("Conversation deleted successfully");
        } catch (Exception e) {
            log.error("Failed to delete conversation", e);
            return ResultUtils.error(ErrorCode.SYSTEM_ERROR, "Failed to delete conversation");
        }
    }
}