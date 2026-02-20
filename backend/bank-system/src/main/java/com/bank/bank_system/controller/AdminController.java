package com.bank.bank_system.controller;

import java.math.BigDecimal;
import java.time.LocalDate; // Ensure this is imported for date logic
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bank.bank_system.model.Account;
import com.bank.bank_system.model.KycRequest;
import com.bank.bank_system.repository.AccountRepository;
import com.bank.bank_system.repository.KycRepository;
import com.bank.bank_system.repository.TransactionRepository;
import com.bank.bank_system.repository.UserRepository;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173") // Allow React Frontend
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private KycRepository kycRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;

    // --- 1. DASHBOARD STATISTICS API (Matched to Frontend) ---
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // 1. Total Users
        long totalUsers = userRepository.count();
        
        // 2. Bank Liquidity (Sum of all account balances)
        // Uses stream reduction to sum up balances safely
        BigDecimal liquidity = accountRepository.findAll().stream()
                .map(Account::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 3. Pending KYC (Count of KYCs with status 'PENDING')
        long pendingKyc = kycRepository.findAll().stream()
                .filter(kyc -> "PENDING".equalsIgnoreCase(kyc.getStatus()))
                .count();

        // 4. Active Accounts
        long activeAccounts = accountRepository.findAll().stream()
                .filter(acc -> "ACTIVE".equalsIgnoreCase(acc.getStatus()))
                .count();

        // 5. Total Transactions (Count of all transactions)
        long totalTransactions = transactionRepository.count();

        // Populate the map keys exactly as the Frontend expects them
        stats.put("totalUsers", totalUsers);
        stats.put("bankLiquidity", liquidity);
        stats.put("pendingKyc", pendingKyc);
        stats.put("activeAccounts", activeAccounts);
        stats.put("totalTransactions", totalTransactions);

        return ResponseEntity.ok(stats);
    }

    // --- 2. GET ALL ACCOUNTS (For Admin Table) ---
    @GetMapping("/accounts/all")
    public ResponseEntity<List<Account>> getAllAccounts() {
        return ResponseEntity.ok(accountRepository.findAll());
    }

    // --- 3. View Active Accounts Only ---
    @GetMapping("/accounts/active")
    public ResponseEntity<List<Account>> getActiveAccounts() {
        List<Account> activeAccounts = accountRepository.findAll().stream()
                .filter(acc -> "ACTIVE".equalsIgnoreCase(acc.getStatus()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(activeAccounts);
    }

    // --- 4. Pending KYC Details ---
    @GetMapping("/kyc/pending-details")
    public ResponseEntity<List<KycRequest>> getPendingKycDetails() {
        List<KycRequest> pending = kycRepository.findAll().stream()
                .filter(k -> "PENDING".equalsIgnoreCase(k.getStatus()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(pending);
    }

    // Note: The Approval/Rejection logic is handled in KycController or AccountController
    // to keep this controller focused on Admin Data & Reporting.
}