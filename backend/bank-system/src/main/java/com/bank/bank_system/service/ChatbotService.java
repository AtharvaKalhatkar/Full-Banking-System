package com.bank.bank_system.service;

import com.bank.bank_system.model.Account;
import com.bank.bank_system.repository.AccountRepository;
import com.bank.bank_system.repository.TransactionRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class ChatbotService {

    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private AccountRepository accountRepository; 

    // A dictionary to store general banking knowledge
    private final Map<String, String> knowledgeBase = new HashMap<>();

    // Initialize the Knowledge Base when the application starts
    @PostConstruct
    public void init() {
        // Loans & Interest
        knowledgeBase.put("loan", "We offer Personal, Home, and Car loans. Personal loan interest starts at 10.5% p.a. Would you like to apply?");
        knowledgeBase.put("interest", "Our Savings Account interest rate is 4% p.a., and Fixed Deposits range from 5.5% to 7.2%.");
        knowledgeBase.put("emi", "EMI stands for Equated Monthly Installment. It is a fixed payment amount made by a borrower to a lender at a specified date each calendar month.");
        
        // Accounts & Deposits
        knowledgeBase.put("savings", "A Savings Account lets you deposit money safely while earning interest. You can withdraw funds anytime.");
        knowledgeBase.put("current", "Current Accounts are for businesses with high transaction volumes. They do not earn interest but offer higher withdrawal limits.");
        knowledgeBase.put("fd", "Fixed Deposits (FD) offer higher interest rates than savings accounts but lock your money for a fixed tenure.");
        knowledgeBase.put("rd", "Recurring Deposits (RD) allow you to save a fixed amount every month while earning interest similar to an FD.");
        
        // Security & Cards
        knowledgeBase.put("pin", "Never share your PIN! To reset it, go to 'Card Details' > 'Manage Card' or visit the nearest ATM.");
        knowledgeBase.put("cvv", "The CVV is a 3-digit security code on the back of your card. Never share this with anyone.");
        knowledgeBase.put("lost", "If you lost your card, please type 'Freeze Card' immediately or go to the Debit Card section to block it.");
        knowledgeBase.put("block", "You can block your card instantly from the 'Debit Card' section in your dashboard.");
        
        // General Banking Terms
        knowledgeBase.put("kyc", "KYC (Know Your Customer) is mandatory verification. You need to submit your PAN and Aadhaar card to complete it.");
        knowledgeBase.put("ifsc", "IFSC is an 11-character code used to identify bank branches for online fund transfers.");
        knowledgeBase.put("neft", "NEFT is a payment system for one-to-one funds transfer. It operates in half-hourly batches.");
        knowledgeBase.put("imps", "IMPS offers instant 24/7 interbank electronic fund transfer.");
        
        // Support
        knowledgeBase.put("contact", "You can reach our 24/7 support team at 1800-NEO-BANK or email support@neobank.com.");
        knowledgeBase.put("branch", "Our branches are open Monday to Saturday, 10:00 AM to 4:00 PM (excluding 2nd & 4th Saturdays).");
    }

    public String answerQuestion(Long userId, String question) {
        String lowerQ = question.toLowerCase().trim();

        // --- LAYER 1: PERSONAL ACCOUNT QUERIES (Database) ---
        
        // 1.1 Balance Check
        if (lowerQ.contains("balance") || lowerQ.contains("money") || lowerQ.contains("amount")) {
            return getBalance(userId);
        }

        // 1.2 Spending & Transactions
        if (lowerQ.contains("spend") || lowerQ.contains("spent") || lowerQ.contains("transaction") || lowerQ.contains("last")) {
            return getSpendingAnalysis(userId, lowerQ);
        }

        // 1.3 Statements
        if (lowerQ.contains("statement") || lowerQ.contains("pdf") || lowerQ.contains("report")) {
            return generateStatementLink(userId, lowerQ);
        }

        // --- LAYER 2: GENERAL KNOWLEDGE (Static Map) ---
        for (Map.Entry<String, String> entry : knowledgeBase.entrySet()) {
            if (lowerQ.contains(entry.getKey())) {
                return entry.getValue();
            }
        }

        // --- LAYER 3: CONVERSATIONAL FALLBACK ---
        if (lowerQ.equals("hi") || lowerQ.equals("hello") || lowerQ.contains("greeting")) {
            return "Hello! I'm Neo. Ask me about your balance, loans, interest rates, or how to block your card.";
        }
        
        if (lowerQ.contains("thank")) {
            return "You're welcome! Happy banking. 🏦";
        }
        
        if (lowerQ.contains("bye")) {
            return "Goodbye! Have a great day.";
        }

        return "I'm not sure about that. Try asking about 'Loans', 'Interest Rates', 'KYC', or your 'Balance'.";
    }

    // --- HELPER METHODS TO KEEP CODE CLEAN ---

    private String getBalance(Long userId) {
        Optional<Account> account = accountRepository.findByUserId(userId);
        return account.map(value -> "Your current available balance is ₹" + value.getBalance())
                      .orElse("I couldn't find an active account linked to your user ID.");
    }

    private String getSpendingAnalysis(Long userId, String question) {
        LocalDate start = LocalDate.now();
        LocalDate end = LocalDate.now();
        String period = "today";

        if (question.contains("yesterday")) {
            start = LocalDate.now().minusDays(1);
            end = LocalDate.now().minusDays(1);
            period = "yesterday";
        } else if (question.contains("last week")) {
            start = LocalDate.now().minusWeeks(1).with(DayOfWeek.MONDAY);
            end = LocalDate.now().minusWeeks(1).with(DayOfWeek.SUNDAY);
            period = "last week";
        } else if (question.contains("this week")) {
            start = LocalDate.now().with(DayOfWeek.MONDAY);
            period = "this week";
        } else if (question.contains("month")) {
            start = LocalDate.now().with(TemporalAdjusters.firstDayOfMonth());
            period = "this month";
        }

        BigDecimal total = transactionRepository.sumSpendingByUserAndDateRange(userId, start, end);
        if (total == null || total.compareTo(BigDecimal.ZERO) == 0) {
            return "You haven't made any transactions during " + period + ".";
        }
        return "You spent a total of ₹" + total + " during " + period + ".";
    }

    private String generateStatementLink(Long userId, String question) {
        // Default to current month if not specified
        LocalDate start = LocalDate.now().with(TemporalAdjusters.firstDayOfMonth());
        LocalDate end = LocalDate.now();
        
        return "Click here to download your statement: " +
               "http://localhost:8080/api/reports/download?userId=" + userId + 
               "&startDate=" + start + "&endDate=" + end;
    }
}