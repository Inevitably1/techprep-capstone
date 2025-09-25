package com.yanhuan.techprep.controller;

import com.yanhuan.techprep.common.BaseResponse;
import com.yanhuan.techprep.common.ErrorCode;
import com.yanhuan.techprep.common.ResultUtils;
import com.yanhuan.techprep.model.entity.ChatMessage;
import com.yanhuan.techprep.model.entity.User;
import com.yanhuan.techprep.service.ChatService;
import com.yanhuan.techprep.service.ConversationService;
import com.yanhuan.techprep.service.UserService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;

import javax.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.List;

@Api(tags = "AI Chatbot")
@RestController
@RequestMapping("/chat")
@Slf4j
public class ChatController {

    @Autowired
    private ChatService chatService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private ConversationService conversationService;

    /**
     * Get chat history for a specific conversation
     */
    @ApiOperation(value = "Get Chat History")
    @GetMapping("/{conversationId}/history")
    public BaseResponse<List<ChatMessage>> getChatHistory(
            @ApiParam(value = "Conversation ID", required = true)
            @PathVariable("conversationId") Long conversationId,
            HttpServletRequest request) {
        try {
            User currentUser = userService.getLoginUser(request);
            
            // Verify user owns the conversation
            if (!conversationService.isUserOwnConversation(currentUser.getId(), conversationId)) {
                return ResultUtils.error(ErrorCode.NO_AUTH_ERROR, "You can only access your own conversations");
            }
            
            List<ChatMessage> history = chatService.getChatHistory(conversationId);
            return ResultUtils.success(history);
        } catch (Exception e) {
            log.error("Failed to get chat history", e);
            return ResultUtils.error(ErrorCode.NOT_LOGIN_ERROR, "Please login first");
        }
    }

    /**
     * Send chat message and get streaming AI response
     */
    @ApiOperation(value = "Send Chat Message (Streaming)")
    @PostMapping(value = "/{conversationId}/send-message-stream", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseBodyEmitter sendChatMessageStream(
            @ApiParam(value = "Conversation ID", required = true)
            @PathVariable("conversationId") Long conversationId,
            @ApiParam(value = "Chat message", required = true)
            @RequestParam("message") String message,
            HttpServletRequest request) {
        
        ResponseBodyEmitter emitter = new ResponseBodyEmitter(120000L); // 2 minute timeout

        new Thread(() -> {
            StringBuilder fullAiResponse = new StringBuilder();
            try {
                // Verify user login
                User currentUser = userService.getLoginUser(request);

                // Verify user owns the conversation
                if (!conversationService.isUserOwnConversation(currentUser.getId(), conversationId)) {
                    emitter.send("Error: You can only send messages to your own conversations");
                    emitter.complete();
                    return;
                }

                if (message == null || message.trim().isEmpty()) {
                    emitter.send("Error: Message cannot be empty");
                    emitter.complete();
                    return;
                }

                log.info("Starting chat message stream for conversation: {} with message length: {}",
                         conversationId, message.length());

                // Save user message first
                chatService.saveUserMessage(conversationId, currentUser.getId(), message.trim());

                // Stream response using callback pattern - resource managed by service
                chatService.sendChatMessageStream(conversationId, message.trim(), chunk -> {
                    try {
                        emitter.send(chunk);
                        fullAiResponse.append(chunk);
                    } catch (IOException e) {
                        log.error("Failed to send chunk to emitter", e);
                        throw new RuntimeException("Failed to send response chunk", e);
                    }
                });

                // Save complete AI response to database
                if (fullAiResponse.length() > 0) {
                    chatService.saveAiMessage(conversationId, currentUser.getId(), fullAiResponse.toString());
                }

                emitter.complete();
                log.info("Completed chat message stream for conversation: {}", conversationId);

            } catch (Exception e) {
                log.error("Chat streaming failed", e);
                try {
                    if (e.getMessage().contains("δ��¼") || e.getMessage().contains("login")) {
                        emitter.send("Error: Please login first");
                    } else {
                        emitter.send("Error: Chat failed - " + e.getMessage());
                    }
                    emitter.complete();
                } catch (IOException ioException) {
                    log.error("Failed to send error message", ioException);
                    emitter.completeWithError(ioException);
                }
            }
        }).start();
        
        return emitter;
    }

    /**
     * Reset conversation (delete all messages)
     */
    @ApiOperation(value = "Reset Conversation")
    @DeleteMapping("/{conversationId}/reset")
    public BaseResponse<String> resetConversation(
            @ApiParam(value = "Conversation ID", required = true)
            @PathVariable("conversationId") Long conversationId,
            HttpServletRequest request) {
        try {
            User currentUser = userService.getLoginUser(request);
            
            // Verify user owns the conversation
            if (!conversationService.isUserOwnConversation(currentUser.getId(), conversationId)) {
                return ResultUtils.error(ErrorCode.NO_AUTH_ERROR, "You can only reset your own conversations");
            }
            
            chatService.resetConversation(conversationId);
            return ResultUtils.success("Conversation reset successfully");
        } catch (Exception e) {
            log.error("Failed to reset conversation", e);
            return ResultUtils.error(ErrorCode.NOT_LOGIN_ERROR, "Please login first");
        }
    }
}