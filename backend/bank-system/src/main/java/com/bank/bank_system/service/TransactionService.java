package com.bank.bank_system.service;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bank.bank_system.model.Transaction;
import com.bank.bank_system.repository.TransactionRepository;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    public Transaction addTransaction(Transaction transaction) {
        // 1. Automatically set the date to "today" if missing
        if (transaction.getTransactionDate() == null) {
            transaction.setTransactionDate(LocalDate.now());
        }

        // 2. Safety Check: Warn in console if saving without account numbers
        // This helps you debug why history might be empty
        if (transaction.getSenderAccountNumber() == null && transaction.getReceiverAccountNumber() == null) {
            System.out.println("⚠️ WARNING: Saving transaction without Sender/Receiver Account Numbers! This transaction won't show in history.");
        }

        // 3. Save to DB (Now includes sender/receiver columns)
        return transactionRepository.save(transaction);
    }
}