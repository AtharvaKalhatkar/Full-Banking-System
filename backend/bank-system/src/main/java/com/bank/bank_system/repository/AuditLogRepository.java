package com.bank.bank_system.repository;

import com.bank.bank_system.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    // We don't need custom queries yet, finding all is enough for the dashboard
}