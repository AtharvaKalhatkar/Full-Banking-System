package com.bank.bank_system.repository;

import com.bank.bank_system.model.DebitCard;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DebitCardRepository extends JpaRepository<DebitCard, Long> {
    // We might need to find a card by Account ID later
    DebitCard findByAccountId(Long accountId);
}