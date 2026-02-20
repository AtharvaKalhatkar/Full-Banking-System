package com.bank.bank_system.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.bank.bank_system.model.Transaction;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // Useful for showing the user their transaction history on the dashboard
    List<Transaction> findByUserId(Long userId);

    // Custom query for the Chatbot spending analysis
    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.userId = :userId AND t.type = 'DEBIT' AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal sumSpendingByUserAndDateRange(
        @Param("userId") Long userId, 
        @Param("startDate") LocalDate startDate, 
        @Param("endDate") LocalDate endDate
    );

    // --- NEW: FOR ADMIN DASHBOARD STATS ---
    // Count transactions that happened on a specific date (Daily Statistics)
    long countByTransactionDate(LocalDate transactionDate);
}