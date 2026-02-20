
package com.bank.bank_system.service;

import com.bank.bank_system.model.Account;
import com.bank.bank_system.model.Transaction; // <--- IMPORT THIS
import com.bank.bank_system.model.User;
import com.bank.bank_system.repository.AccountRepository;
import com.bank.bank_system.repository.TransactionRepository; // <--- IMPORT THIS
import com.bank.bank_system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.bank.bank_system.model.DebitCard;
    import com.bank.bank_system.repository.DebitCardRepository;

import java.math.BigDecimal;
import java.time.LocalDate; // <--- IMPORT THIS
import java.util.List;
import java.util.Random;

@Service
public class AccountService {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository; // <--- INJECT THIS

    @Autowired
        private DebitCardRepository debitCardRepository;

    // 1. Logic for User to Apply for an Account
   // 1. Logic for User to Apply for an Account
    public Account createAccount(Long userId, String accountType) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Account account = new Account();
        account.setUser(user);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setStatus("PENDING");
        
        // Generate Account Number
        account.setAccountNumber("ACCT" + (1000000000L + new Random().nextLong(9000000000L)));

        // --- ADD THIS LINE TO FIX THE ERROR ---
        account.setIfscCode("BANK0001234"); // Default IFSC for your bank
        // -------------------------------------

        return accountRepository.save(account);
    }

    // 2. Logic for Admin to View Pending Accounts
    public List<Account> getPendingAccounts() {
        return accountRepository.findByStatus("PENDING");
    }

    // 3. Logic for Admin to Approve an Account (AND GENERATE CARD)
        public Account approveAccount(Long accountId) {
            Account account = accountRepository.findById(accountId)
                    .orElseThrow(() -> new RuntimeException("Account not found"));
            
            // 1. Activate Account
            account.setStatus("ACTIVE");
            accountRepository.save(account);

            // 2. Generate Debit Card
            DebitCard card = new DebitCard();
            card.setAccount(account);
            
            // Generate 16-digit Card Number (Simple random logic for demo)
            long random16 = 1000_0000_0000_0000L + new Random().nextLong(9000_0000_0000_0000L);
            card.setCardNumber(String.valueOf(random16));
            
            // Generate 3-digit CVV
            int random3 = 100 + new Random().nextInt(900);
            card.setCvv(String.valueOf(random3));
            
            // Set Expiry (5 Years from today)
            card.setExpiryDate(LocalDate.now().plusYears(5));

            debitCardRepository.save(card);

            return account;
        }

    // ... existing imports

    // 4. Deposit Money (Add to Balance)
    public Account deposit(Long accountId, BigDecimal amount) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        // Add money
        account.setBalance(account.getBalance().add(amount));
        
        // Create Transaction Record (So Chatbot can see it)
        Transaction tx = new Transaction();
        tx.setUserId(account.getUser().getId());
        tx.setAmount(amount);
        tx.setType("CREDIT"); // Credit means money coming IN
        tx.setTransactionDate(LocalDate.now());
        transactionRepository.save(tx);
        
        return accountRepository.save(account);
    }

    // 5. Withdraw Money (Deduct Balance) - UPDATED WITH SECURITY CHECK
    public Account withdraw(Long accountId, BigDecimal amount) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        // --- SECURITY CHECK: STOP IF FROZEN ---
        if ("FROZEN".equals(account.getStatus()) || "BLOCKED".equals(account.getStatus())) {
            throw new RuntimeException("Transaction Failed: Account is Frozen!");
        }
        // --------------------------------------

        // Check if they have enough money
        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient Balance");
        }

        // Deduct money
        account.setBalance(account.getBalance().subtract(amount));

        // Create Transaction Record
        Transaction tx = new Transaction();
        tx.setUserId(account.getUser().getId());
        tx.setAmount(amount);
        tx.setType("DEBIT"); // Debit means money going OUT
        tx.setTransactionDate(LocalDate.now());
        transactionRepository.save(tx);

        return accountRepository.save(account);
    }

    // 6. Check Name API (For Money Transfer)
    public String getAccountOwnerName(String accountNumber, String ifscCode) {
        Account account = accountRepository.findByAccountNumberAndIfscCode(accountNumber, ifscCode)
                .orElseThrow(() -> new RuntimeException("Account not found with provided details"));
        
        return account.getUser().getUsername();
    }

    // 7. Check Balance Feature
    public BigDecimal getBalance(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        return account.getBalance();
    }

    // ... existing imports

    // 8. Freeze Account (Stop all outgoing money)
    public Account freezeAccount(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        account.setStatus("FROZEN");
        return accountRepository.save(account);
    }

    // 9. Unfreeze Account (Restore access)
    public Account unfreezeAccount(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        
        account.setStatus("ACTIVE");
        return accountRepository.save(account);
    }

    // Helper to find account by User ID
    public Account getAccountByUserId(Long userId) {
        return accountRepository.findByUserId(userId).orElse(null);
    }

    


}