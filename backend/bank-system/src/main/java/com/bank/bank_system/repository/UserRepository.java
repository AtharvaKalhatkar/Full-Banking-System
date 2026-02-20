package com.bank.bank_system.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bank.bank_system.model.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Spring Boot automatically writes the SQL for this just based on the method name!
    Optional<User> findByUsername(String username);
}