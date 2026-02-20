package com.bank.bank_system.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bank.bank_system.model.User;
import com.bank.bank_system.repository.UserRepository;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173") // Ensure React can talk to Java
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // 1. Register User
    @PostMapping("/register")
    public ResponseEntity<String> registerUser(@RequestBody User user) {
        // FIXED: findByUsername returns an Optional, so use .isPresent()
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Username already taken!");
        }
        
        // Ensure role is set if frontend sends it empty
        if (user.getRole() == null) {
            user.setRole("ROLE_USER");
        }
        
        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully");
    }

    // 2. Login User
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> loginData) {
        String username = loginData.get("username");
        String password = loginData.get("password");

        // Using Optional properly here
        User user = userRepository.findByUsername(username).orElse(null);

        if (user == null || !user.getPassword().equals(password)) {
            return ResponseEntity.status(401).body("Invalid Username or Password");
        }

        return ResponseEntity.ok(user);
    }
}