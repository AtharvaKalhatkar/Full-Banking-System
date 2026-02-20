package com.bank.bank_system.repository;

import com.bank.bank_system.model.KycRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KycRepository extends JpaRepository<KycRequest, Long> {
    KycRequest findByUserId(Long userId);

    long countByStatus(String status);
}