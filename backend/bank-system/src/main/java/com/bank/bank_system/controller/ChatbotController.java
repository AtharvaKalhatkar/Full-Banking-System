package com.bank.bank_system.controller;

import com.bank.bank_system.service.ChatbotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:5173") // Allow React Access
public class ChatbotController {

    @Autowired
    private ChatbotService chatbotService;

    @PostMapping("/ask")
    public ResponseEntity<String> askQuestion(
            @RequestParam Long userId, // Expects ?userId=... in the URL
            @RequestBody Map<String, String> payload) {
        
        // Extracts the "question" string from the incoming JSON
        String question = payload.get("question");
        
        // Logic handled by ChatbotService (Balance, Spending, Reports)
        String response = chatbotService.answerQuestion(userId, question);
        
        return ResponseEntity.ok(response);
    }
}