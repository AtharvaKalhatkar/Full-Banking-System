package com.bank.bank_system.service;

import com.bank.bank_system.model.Account;
import com.bank.bank_system.model.Transaction;
import com.bank.bank_system.repository.AccountRepository;
import com.bank.bank_system.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class FundTransferService {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Transactional // This is CRITICAL. It ensures both actions happen or neither does.
    public String transferFunds(Long fromAccountId, String toAccountNumber, BigDecimal amount) {
        
        // 1. Fetch Sender's Account
        Account sender = accountRepository.findById(fromAccountId)
                .orElseThrow(() -> new RuntimeException("Sender account not found"));

        // --- SECURITY CHECK: STOP IF FROZEN ---
        // This prevents money from leaving the account if the Admin blocked it.
        if ("FROZEN".equals(sender.getStatus()) || "BLOCKED".equals(sender.getStatus())) {
            throw new RuntimeException("Transfer Failed: Your Account is Frozen!");
        }
        // --------------------------------------

        // 2. Fetch Receiver's Account
        Account receiver = accountRepository.findByAccountNumber(toAccountNumber)
                .orElseThrow(() -> new RuntimeException("Receiver account not found"));

        // 3. Validation: Check if Sender has enough money
        if (sender.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient Balance!");
        }

        // 4. Perform the Transfer (Update Balances)
        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));

        // 5. Save updated accounts
        accountRepository.save(sender);
        accountRepository.save(receiver);

        // 6. Record the Transactions for History (So the Chatbot can see it!)
        
        // Sender's Record (Debit)
        Transaction debitTx = new Transaction();
        debitTx.setUserId(sender.getUser().getId());
        debitTx.setAmount(amount);
        debitTx.setType("DEBIT");
        debitTx.setTransactionDate(LocalDate.now());
        transactionRepository.save(debitTx);

        // Receiver's Record (Credit)
        Transaction creditTx = new Transaction();
        creditTx.setUserId(receiver.getUser().getId());
        creditTx.setAmount(amount);
        creditTx.setType("CREDIT");
        creditTx.setTransactionDate(LocalDate.now());
        transactionRepository.save(creditTx);

        return "Transfer Successful!";
    }
}