package com.yanhuan.techprep.config;

import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Gemini AI Configuration
 */
@Configuration
@Slf4j
public class GeminiConfig {

    @Value("${gemini.api.key:#{environment.GEMINI_API_KEY}}")
    private String apiKey;

    @Bean
    public Client geminiClient() {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            log.warn("Gemini API key not configured. Please set GEMINI_API_KEY environment variable.");
            throw new IllegalStateException("Gemini API key is required");
        }
        
        log.info("Initializing Gemini Client...");
        return Client.builder()
                .apiKey(apiKey)
                .httpOptions(HttpOptions.builder().apiVersion("v1alpha").build())
                .build();
    }
}