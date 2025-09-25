package com.yanhuan.techprep.service;

import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;

@Service
@Slf4j
public class PdfTextExtractorService {

    private static final long MAX_PDF_SIZE = 20 * 1024 * 1024; // 20MB
    
    /**
     * Extract text content from PDF file
     *
     * @param pdfFile The PDF file to extract text from
     * @return Extracted text content
     * @throws RuntimeException if extraction fails
     */
    public String extractTextFromPdf(MultipartFile pdfFile) {
        validatePdfFile(pdfFile);
        
        log.info("Extracting text from PDF: {} (size: {} bytes)", 
                 pdfFile.getOriginalFilename(), pdfFile.getSize());
        
        try (InputStream inputStream = pdfFile.getInputStream();
             PDDocument document = PDDocument.load(inputStream)) {
            
            PDFTextStripper stripper = new PDFTextStripper();
            String extractedText = stripper.getText(document);
            
            log.info("Successfully extracted {} characters from PDF", extractedText.length());
            
            if (extractedText.trim().isEmpty()) {
                throw new RuntimeException("No text content found in PDF document");
            }
            
            return extractedText.trim();
            
        } catch (IOException e) {
            log.error("Failed to extract text from PDF: {}", pdfFile.getOriginalFilename(), e);
            throw new RuntimeException("PDF text extraction failed: " + e.getMessage(), e);
        }
    }
    
    /**
     * Validate PDF file before processing
     */
    private void validatePdfFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("PDF file is empty");
        }
        
        if (file.getSize() > MAX_PDF_SIZE) {
            throw new IllegalArgumentException("PDF file size exceeds 20MB limit");
        }
        
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new IllegalArgumentException("File must be a PDF document");
        }
        
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".pdf")) {
            throw new IllegalArgumentException("File must have .pdf extension");
        }
    }
}