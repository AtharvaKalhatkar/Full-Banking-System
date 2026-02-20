package com.bank.bank_system.controller;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Comparator;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bank.bank_system.model.Transaction;
import com.bank.bank_system.service.TransactionService;
import com.bank.bank_system.repository.TransactionRepository;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    @Autowired
    private TransactionRepository transactionRepository;

    // 1. Add Transaction
    @PostMapping("/add")
    public ResponseEntity<Transaction> addTransaction(@RequestBody Transaction transaction) {
        Transaction newTransaction = transactionService.addTransaction(transaction);
        return ResponseEntity.ok(newTransaction);
    }

    // 2. Get History (Fixed to use the new fields)
    @GetMapping("/history/{accountNumber}")
    public ResponseEntity<List<Transaction>> getTransactionHistory(@PathVariable String accountNumber) {
        
        List<Transaction> history = transactionRepository.findAll().stream()
            .filter(t -> isAccountInvolved(t, accountNumber))
            .sorted(Comparator.comparing(Transaction::getId).reversed()) // Newest first
            .collect(Collectors.toList());

        return ResponseEntity.ok(history);
    }

    // Helper method to check if the account is Sender OR Receiver
    private boolean isAccountInvolved(Transaction t, String accNo) {
        boolean isSender = t.getSenderAccountNumber() != null && t.getSenderAccountNumber().equals(accNo);
        boolean isReceiver = t.getReceiverAccountNumber() != null && t.getReceiverAccountNumber().equals(accNo);
        
        return isSender || isReceiver;
    }
}