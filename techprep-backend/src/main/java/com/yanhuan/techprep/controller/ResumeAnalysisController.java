package com.yanhuan.techprep.controller;

import com.yanhuan.techprep.service.AiBasicService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;

import java.io.IOException;

/**
 * Resume Analysis Controller
 */
@Api(tags = "Resume Analysis")
@RestController
@RequestMapping("/gemini/test")
@Slf4j
public class ResumeAnalysisController {

    @Autowired
    private AiBasicService geminiTestService;

    /**
     * Analyze resume against job description using AI with streaming response
     */
    @ApiOperation(value = "Analyze Resume Against Job Description with AI (Streaming)")
    @PostMapping(value = "/analyze-resume-job-match-stream", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseBodyEmitter analyzeResumeJobMatchStream(
            @ApiParam(value = "Resume PDF file to analyze", required = true)
            @RequestParam("file") MultipartFile file,
            @ApiParam(value = "Target job description", required = true)
            @RequestParam("jobDescription") String jobDescription) {
        
        ResponseBodyEmitter emitter = new ResponseBodyEmitter(120000L); // 2 minute timeout
        
        // Handle streaming in a separate thread to avoid blocking
        new Thread(() -> {
            // Helper method to safely send data to emitter
            java.util.function.BiConsumer<String, Boolean> safeSend = (data, isComplete) -> {
                try {
                    emitter.send(data);
                    if (isComplete) {
                        emitter.complete();
                    }
                } catch (IllegalStateException e) {
                    log.warn("Emitter already completed, cannot send data: {}", data.substring(0, Math.min(50, data.length())));
                } catch (IOException e) {
                    log.error("Failed to send data to emitter", e);
                    try {
                        emitter.completeWithError(e);
                    } catch (IllegalStateException ex) {
                        log.warn("Emitter already completed when trying to complete with error");
                    }
                }
            };

            try {
                if (file == null || file.isEmpty()) {
                    safeSend.accept("Error: Resume PDF file is required", true);
                    return;
                }

                if (jobDescription == null || jobDescription.trim().isEmpty()) {
                    safeSend.accept("Error: Job description is required", true);
                    return;
                }

                log.info("Starting streaming resume-job matching analysis for file: {}", file.getOriginalFilename());

                // Stream response using callback pattern - resource managed by service
                geminiTestService.analyzeResumeJobMatchStream(file, jobDescription.trim(), text -> {
                    safeSend.accept(text, false);
                });

                safeSend.accept("", true); // Complete without sending additional data

            } catch (IllegalArgumentException e) {
                log.error("Resume file validation failed", e);
                safeSend.accept("Error: " + e.getMessage(), true);
            } catch (Exception e) {
                log.error("Streaming resume-job matching analysis failed", e);
                safeSend.accept("Error: Resume analysis failed - " + e.getMessage(), true);
            } // No finally block needed - service manages resources
        }).start();
        
        return emitter;
    }
}