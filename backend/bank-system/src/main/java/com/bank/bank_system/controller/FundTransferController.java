package com.bank.bank_system.controller;

import com.bank.bank_system.service.FundTransferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/account")
@CrossOrigin(origins = "http://localhost:5173") // Allow React frontend to access
public class FundTransferController {

    @Autowired
    private FundTransferService fundTransferService;

    @PostMapping("/transfer")
    public ResponseEntity<String> transfer(@RequestBody Map<String, Object> payload) {
        try {
            // Extracting values from the React JSON payload
            Long fromAccountId = Long.valueOf(payload.get("fromAccountId").toString());
            String toAccountNumber = payload.get("toAccountNumber").toString();
            BigDecimal amount = new BigDecimal(payload.get("amount").toString());

            // Executing the transfer logic via the Service layer
            String result = fundTransferService.transferFunds(fromAccountId, toAccountNumber, amount);
            
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            // Returns the specific error (e.g., "Insufficient Balance") to the frontend
            return ResponseEntity.badRequest().body("Transfer Failed: " + e.getMessage());
        }
    }
}