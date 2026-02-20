package com.bank.bank_system.repository;

import java.math.BigDecimal; // Import for liquidity calculation
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bank.bank_system.model.Account;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {
    
    // Find account by User ID (Useful for the Dashboard)
    Optional<Account> findByUserId(Long userId);

    // Find all accounts by status (For Admin lists)
    List<Account> findByStatus(String status);

    // --- NEW: FOR ADMIN DASHBOARD STATS ---
    
    // 1. Count accounts by status (ACTIVE, FROZEN, PENDING)
    long countByStatus(String status);

    // 2. Sum of ALL money in the bank (Total Liquidity)
    // COALESCE ensures we return 0 if there are no accounts yet
    @Query("SELECT COALESCE(SUM(a.balance), 0) FROM Account a")
    BigDecimal getTotalBankBalance();

    // ---------------------------------------

    Optional<Account> findByAccountNumber(String accountNumber);

    // Find account by BOTH Account Number AND IFSC Code
    Optional<Account> findByAccountNumberAndIfscCode(String accountNumber, String ifscCode);
}