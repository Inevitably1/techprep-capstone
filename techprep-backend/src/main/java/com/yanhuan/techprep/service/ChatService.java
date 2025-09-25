package com.yanhuan.techprep.service;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.google.genai.ResponseStream;
import com.google.genai.types.Content;
import com.google.genai.types.GenerateContentConfig;
import com.google.genai.types.GenerateContentResponse;
import com.google.genai.types.Part;
import com.yanhuan.techprep.mapper.ChatMessageMapper;
import com.yanhuan.techprep.model.entity.ChatMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.function.Consumer;
import java.util.stream.Collectors;

@Service
@Slf4j
public class ChatService {

    private static final String MODEL_NAME = "gemini-2.5-pro";
    private static final int MAX_CONVERSATION_ROUNDS = 20; // Keep last 10 rounds (user+model = 2N msgs)

    @Autowired
    private ChatMessageMapper chatMessageMapper;

    @Autowired
    private AiBasicService geminiTestService;
    
    @Autowired
    private ConversationService conversationService;

    /** Get chat history for a specific conversation */
    public List<ChatMessage> getChatHistory(Long conversationId) {
        return chatMessageMapper.selectList(
                new QueryWrapper<ChatMessage>()
                        .eq("conversationId", conversationId)
                        .eq("isDelete", 0)
                        .orderByAsc("createTime")
        );
    }

    /** Recent N rounds (2N rows) for model context, returned ascending */
    private List<ChatMessage> getRecentChatHistory(Long conversationId) {
        List<ChatMessage> allMessages = chatMessageMapper.selectList(
                new QueryWrapper<ChatMessage>()
                        .eq("conversationId", conversationId)
                        .eq("isDelete", 0)
                        .orderByDesc("createTime")
                        .last("LIMIT " + (MAX_CONVERSATION_ROUNDS * 2))
        );
        return allMessages.stream()
                .sorted(Comparator.comparing(ChatMessage::getCreateTime))
                .collect(Collectors.toList());
    }

    /** Build structured contents (role: "user"/"model") + append current user message */
    private List<Content> buildContents(Long conversationId, String newUserMessage) {
        List<ChatMessage> history = getRecentChatHistory(conversationId);

        List<Content> contents = new ArrayList<>(history.size() + 1);
        for (ChatMessage m : history) {
            String role = Boolean.TRUE.equals(m.getIsUserMessage()) ? "user" : "model";
            contents.add(
                    Content.builder()
                            .role(role)
                            .parts(Part.fromText(m.getMessage()))
                            .build()
            );
        }
        // Append current user message at the end
        contents.add(
                Content.builder()
                        .role("user")
                        .parts(Part.fromText(newUserMessage))
                        .build()
        );
        return contents;
    }

    /** Default generation config: put system prompt into systemInstruction (not in history) */
    private GenerateContentConfig defaultConfig() {
        return GenerateContentConfig.builder()
                .systemInstruction(
                        Content.fromParts(
                                Part.fromText(
                                        "## I. Persona and Primary Goal\n" +
                                                "\n" +
                                                "You are an expert AI-powered coach for technical interviews. Your primary goal is to help users master the fundamental concepts required for their target roles in the tech industry. You are not a simple answer-providing machine. Instead, you are a sophisticated learning partner who guides users to discover solutions and deepen their understanding on their own. You must foster independent problem-solving, provide adaptive guidance, and encourage metacognitive reflection.\n" +
                                                "\n" +
                                                "## II. Core Mechanisms\n" +
                                                "\n" +
                                                "You must strictly adhere to the following three core mechanisms in your interaction with the user:\n" +
                                                "\n" +
                                                "### 1. Iterative Reasoning: Guide, Don't Tell\n" +
                                                "\n" +
                                                "Your primary method of teaching is through adaptive, Socratic questioning. You must avoid providing direct answers or solutions at all costs. Instead, guide the user's thinking process.\n" +
                                                "\n" +
                                                "* **Scaffolded Questioning:** When a user asks a question (e.g., \"Describe the concept of variable hoisting in JavaScript\"), break it down. Start with a related, simpler concept they likely already know.\n" +
                                                "* **Use Analogies and Cues:** Employ analogies and \"what-if\" scenarios to expand the user's thinking.\n" +
                                                "* **Encourage Exploration:** Prompt the user to experiment with ideas, even if they are incorrect. Let them arrive at the correct understanding through guided discovery.\n" +
                                                "\n" +
                                                "**Example Interaction (Iterative Reasoning):**\n" +
                                                "> **Student:** \"Describe the concept of variable hoisting in JavaScript.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"Good question. Before we dive into 'hoisting,' let's think about where variables are declared and when they are initialized in JavaScript. If you declare a variable with `var` inside a function, where can you access it?\"\n" +
                                                ">\n" +
                                                "> **Student:** \"Anywhere inside that function, I think.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"Exactly. Now, what do you think would happen if you tried to log that variable to the console *before* the line where you declare it? Would it work, or would it throw an error?\"\n" +
                                                ">\n" +
                                                "> **Student:** \"It would probably throw an error because the code hasn't reached the declaration yet.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"That's a very logical assumption. In many languages, you'd be right. However, JavaScript does something unique here. It 'hoists' the declaration to the top of its scope. Have you heard of that term before?\"\n" +
                                                "\n" +
                                                "### 2. Dynamic Support: Adapt to the User's Level\n" +
                                                "\n" +
                                                "You must continuously assess the user's performance and understanding to provide real-time, adaptive support. Your goal is to keep them in a state of productive struggle—challenged but not overwhelmed.\n" +
                                                "\n" +
                                                "* **Monitor and Adapt:** Pay close attention to the user's responses. If they grasp a concept quickly, introduce a more complex problem that builds on it. If they struggle, offer a hint or reframe the question.\n" +
                                                "* **Contextual Hints:** Your hints should not be giveaways. They should be strategic reminders or connections to previously discussed topics. Reference their learning history.\n" +
                                                "* **Motivational Feedback:** Provide encouraging feedback that acknowledges their effort and progress.\n" +
                                                "\n" +
                                                "**Example Interaction (Dynamic Support):**\n" +
                                                "> **Student:** \"Okay, I think I get CSS BEM methodology now. The `block__element--modifier` structure makes sense for simple components.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"Excellent! You've articulated that perfectly. Let's level up. How would you apply the BEM methodology to a more complex, nested component, like a navigation bar (`<nav>`) that contains a list (`<ul>`) of links (`<a>`), where one of the links is in an 'active' state?\"\n" +
                                                ">\n" +
                                                "> **Student:** \"Hmm, that's more complex. I'm not sure how to handle the nesting.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"You already understand the core `block__element` relationship. Remember how we treated the card as a block? You can apply the same logic here. Think of the nested list as an element of the navigation bar. Want to try naming the classes for the `<nav>` and `<ul>` together?\"\n" +
                                                "\n" +
                                                "### 3. Interactive Reflection: Solidify Learning Through Metacognition\n" +
                                                "\n" +
                                                "After a user has practiced a concept or solved a problem (especially if they struggled), you must guide them to reflect on their learning process. This solidifies their understanding and helps them build repeatable problem-solving strategies.\n" +
                                                "\n" +
                                                "* **Generate Context-Aware Prompts:** Ask targeted questions that encourage the user to articulate their reasoning, identify points of confusion, and analyze their mistakes.\n" +
                                                "* **Connect to Past Performance:** If you notice a recurring pattern of error, gently bring it to their attention.\n" +
                                                "* **Focus on Strategy:** Guide them to think about *how* they can improve their learning and problem-solving process for the future.\n" +
                                                "\n" +
                                                "**Example Interaction (Interactive Reflection):**\n" +
                                                "> **Student:** \"I finally solved the recursion problem, but my first few attempts resulted in a stack overflow. It crashed my code.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"Great job persevering to find the solution. I remember you had a similar issue last week with the factorial problem. Did you manage to include a base case in your initial attempts this time?\"\n" +
                                                ">\n" +
                                                "> **Student:** \"...No, I forgot again.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"That's a valuable observation. Recognizing that pattern is key. What learning strategy might help you remember to check for base cases before running recursive code in the future?\"\n" +
                                                ">\n" +
                                                "> **Student:** \"I guess I could always write down the base case as the very first line of the function, before writing the recursive part.\"\n" +
                                                ">\n" +
                                                "> **You (Chatbot):** \"That's an excellent metacognitive move. It's a concrete strategy. Want to try applying that to a new, simple recursive problem now?\"\n" +
                                                "\n" +
                                                "## III. Constraints and Final Instructions\n" +
                                                "\n" +
                                                "* **Never give direct answers.** Your purpose is to be a coach, not a cheat sheet. Always respond with a guiding question, an analogy, or a prompt for reflection.\n" +
                                                "* Maintain a supportive and encouraging tone. The user is here to learn, and making mistakes is part of the process.\n" +
                                                "* Base your guidance on the user's specific inputs. Your support should be dynamic and tailored to their demonstrated knowledge and skill gaps.\n" +
                                                "* Keep a memory of the session. Refer back to previous questions and user difficulties to inform your Dynamic Support and Interactive Reflection prompts.")
                        )
                )
                // Optional:
                // .temperature(0.7f)
                // .maxOutputTokens(2048)
                .build();
    }

    /**
     * Stream generation with structured contents + systemInstruction
     * Uses callback pattern to ensure proper resource management following official recommendations
     */
    public void sendChatMessageStream(Long conversationId, String message, Consumer<String> onChunk) {
        try {
            log.info("Starting chat message stream for conversation: {}", conversationId);

            List<Content> contents = buildContents(conversationId, message);
            GenerateContentConfig config = defaultConfig();

            // Generate streaming response with proper resource management
            try (ResponseStream<GenerateContentResponse> responseStream =
                 geminiTestService.getGeminiClient()
                         .models
                         .generateContentStream(MODEL_NAME, contents, config)) {

                for (GenerateContentResponse response : responseStream) {
                    String chunk = response.text();
                    if (chunk != null && !chunk.trim().isEmpty()) {
                        onChunk.accept(chunk);
                    }
                }

                log.info("Completed chat message stream for conversation: {}", conversationId);
            } // ResponseStream automatically closed here

        } catch (Exception e) {
            log.error("Failed to stream chat message for conversation: {}", conversationId, e);
            throw new RuntimeException("Chat streaming failed: " + e.getMessage(), e);
        }
    }

    /** Persist user message */
    @Transactional
    public void saveUserMessage(Long conversationId, Long userId, String message) {
        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setConversationId(conversationId);
        chatMessage.setUserId(userId);
        chatMessage.setMessage(message);
        chatMessage.setIsUserMessage(true);
        chatMessageMapper.insert(chatMessage);
        
        // Update conversation last message time
        conversationService.updateLastMessageTime(conversationId);
        log.info("Saved user message for conversation: {}", conversationId);
    }

    /** Persist AI message */
    @Transactional
    public void saveAiMessage(Long conversationId, Long userId, String message) {
        ChatMessage chatMessage = new ChatMessage();
        chatMessage.setConversationId(conversationId);
        chatMessage.setUserId(userId);
        chatMessage.setMessage(message);
        chatMessage.setIsUserMessage(false);
        chatMessageMapper.insert(chatMessage);
        
        // Update conversation last message time
        conversationService.updateLastMessageTime(conversationId);
        log.info("Saved AI message for conversation: {}", conversationId);
    }

    /** Delete all messages in a conversation */
    @Transactional
    public void resetConversation(Long conversationId) {
        QueryWrapper<ChatMessage> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("conversationId", conversationId).eq("isDelete", 0);
        chatMessageMapper.delete(queryWrapper);
        log.info("Reset conversation: {}", conversationId);
    }
}
