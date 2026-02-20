package com.bank.bank_system.controller;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bank.bank_system.model.Account;
import com.bank.bank_system.model.AuditLog;
import com.bank.bank_system.model.DebitCard;
import com.bank.bank_system.repository.AccountRepository;
import com.bank.bank_system.repository.AuditLogRepository;
import com.bank.bank_system.repository.DebitCardRepository;
import com.bank.bank_system.service.AccountService;
import com.bank.bank_system.service.AuditService;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173") // Allow React Frontend
public class AccountController {

    @Autowired
    private AccountService accountService;

    @Autowired
    private DebitCardRepository debitCardRepository;

    @Autowired
    private AuditService auditService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private AccountRepository accountRepository;

    // --- 1. User applies for an account ---
    @PostMapping("/apply")
    public ResponseEntity<Account> applyForAccount(@RequestBody Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("userId").toString());
        String accountType = payload.get("accountType").toString();
        
        Account newAccount = accountService.createAccount(userId, accountType);
        return ResponseEntity.ok(newAccount);
    }

    // --- 2. Admin views pending accounts ---
    @GetMapping("/pending")
    public ResponseEntity<List<Account>> getPendingAccounts() {
        return ResponseEntity.ok(accountService.getPendingAccounts());
    }

    // --- 3. Admin approves an account ---
    @PostMapping("/{accountId}/approve")
    public ResponseEntity<String> approveAccount(@PathVariable Long accountId) {
        accountService.approveAccount(accountId);
        auditService.logAction("APPROVE_ACCOUNT", "Admin", "Approved Account ID: " + accountId);
        return ResponseEntity.ok("Account Approved Successfully!");
    }

    // --- 4. Deposit Money ---
    @PostMapping("/{accountId}/deposit")
    public ResponseEntity<Account> deposit(@PathVariable Long accountId, @RequestBody Map<String, BigDecimal> request) {
        BigDecimal amount = request.get("amount");
        Account updatedAccount = accountService.deposit(accountId, amount);
        return ResponseEntity.ok(updatedAccount);
    }

    // --- 5. Withdraw Money ---
    @PostMapping("/{accountId}/withdraw")
    public ResponseEntity<Account> withdraw(@PathVariable Long accountId, @RequestBody Map<String, BigDecimal> request) {
        BigDecimal amount = request.get("amount");
        Account updatedAccount = accountService.withdraw(accountId, amount);
        return ResponseEntity.ok(updatedAccount);
    }

    // --- 6. Fetch Name API (For Transfers) ---
    @GetMapping("/search")
    public ResponseEntity<Map<String, String>> searchAccount(
            @RequestParam String accountNumber, 
            @RequestParam String ifscCode) {
        
        String ownerName = accountService.getAccountOwnerName(accountNumber, ifscCode);
        return ResponseEntity.ok(Map.of("ownerName", ownerName));
    }

    // --- 7. Check Balance API ---
    @GetMapping("/{accountId}/balance")
    public ResponseEntity<Map<String, BigDecimal>> getBalance(@PathVariable Long accountId) {
        BigDecimal balance = accountService.getBalance(accountId);
        return ResponseEntity.ok(Map.of("balance", balance));
    }

    // --- 8. View Debit Card Details ---
    @GetMapping("/{accountId}/card")
    public ResponseEntity<DebitCard> getDebitCard(@PathVariable Long accountId) {
        DebitCard card = debitCardRepository.findByAccountId(accountId);
        return ResponseEntity.ok(card);
    }

    // --- 9. Freeze Account (Admin Only) ---
    @PostMapping("/{accountId}/freeze")
    public ResponseEntity<String> freezeAccount(@PathVariable Long accountId) {
        // Option A: Use Service if available
        // accountService.freezeAccount(accountId);
        
        // Option B: Direct Repository Update (Safer if service method is missing)
        return accountRepository.findById(accountId).map(account -> {
            account.setStatus("FROZEN");
            accountRepository.save(account);
            auditService.logAction("FREEZE_ACCOUNT", "Admin", "Froze Account ID: " + accountId);
            return ResponseEntity.ok("Account is now FROZEN.");
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- 10. Unfreeze Account (Admin Only) ---
    @PostMapping("/{accountId}/unfreeze")
    public ResponseEntity<String> unfreezeAccount(@PathVariable Long accountId) {
        return accountRepository.findById(accountId).map(account -> {
            account.setStatus("ACTIVE"); // Set status back to ACTIVE
            accountRepository.save(account);
            auditService.logAction("UNFREEZE_ACCOUNT", "Admin", "Unfroze Account ID: " + accountId);
            return ResponseEntity.ok("Account is ACTIVE again.");
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- 11. View Audit Logs ---
    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLog>> getAuditLogs() {
        return ResponseEntity.ok(auditLogRepository.findAll());
    }

    // --- 12. GET Account by User ID (For User Dashboard) ---
    @GetMapping("/user/{userId}")
    public ResponseEntity<Account> getAccountByUserId(@PathVariable Long userId) {
        return accountRepository.findByUserId(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // --- 13. Find Name by Account Number ---
    @GetMapping("/find-name/{accountNumber}")
    public ResponseEntity<?> getAccountHolderName(@PathVariable String accountNumber) {
        return accountRepository.findByAccountNumber(accountNumber)
                .map(acc -> {
                    Map<String, String> response = new HashMap<>();
                    response.put("name", acc.getUser().getUsername());
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Collections.singletonMap("error", "Account not found")));
    }

    // --- 14. NEW: Get ALL Accounts (For Admin Dashboard Table) ---
    @GetMapping("/all")
    public ResponseEntity<List<Account>> getAllAccounts() {
        return ResponseEntity.ok(accountRepository.findAll());
    }
}