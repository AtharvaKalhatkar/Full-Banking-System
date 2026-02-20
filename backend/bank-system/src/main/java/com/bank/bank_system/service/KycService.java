package com.bank.bank_system.service;

import com.bank.bank_system.model.Account;
import com.bank.bank_system.model.KycRequest;
import com.bank.bank_system.model.User;
import com.bank.bank_system.repository.KycRepository;
import com.bank.bank_system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class KycService {

    @Autowired
    private KycRepository kycRepository;
    
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountService accountService; // <--- Inject AccountService

    private final String UPLOAD_DIR = "uploads/";

    // 1. Submit KYC
    public KycRequest submitKyc(Long userId, String pan, String aadhar, MultipartFile file) throws IOException {
        // ... (Keep your existing validation & file save logic here) ...
        
        // (Paste your regex validation and file saving code from previous step here)
        if (!Pattern.matches("[A-Z]{5}[0-9]{4}[A-Z]{1}", pan)) throw new RuntimeException("Invalid PAN");
        if (!Pattern.matches("[2-9]{1}[0-9]{11}", aadhar)) throw new RuntimeException("Invalid Aadhaar");

        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);
        String fileName = userId + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        
        KycRequest kyc = new KycRequest();
        kyc.setUser(user);
        kyc.setPanNumber(pan);
        kyc.setAadharNumber(aadhar);
        kyc.setDocumentImagePath(filePath.toString());
        kyc.setStatus("PENDING");
        kyc.setDocumentType("ID_PROOF");

        return kycRepository.save(kyc);
    }

    // 2. Get Pending (Admin)
    public List<KycRequest> getPendingKycs() {
        return kycRepository.findAll().stream()
                .filter(k -> "PENDING".equals(k.getStatus()))
                .toList();
    }

    // 3. Get KYC Status (User Check)
    public String getKycStatus(Long userId) {
        KycRequest kyc = kycRepository.findByUserId(userId);
        return (kyc != null) ? kyc.getStatus() : "NOT_SUBMITTED";
    }

    // 4. Approve KYC & AUTO-CREATE ACCOUNT + CARD
    public KycRequest approveKyc(Long kycId) {
        KycRequest kyc = kycRepository.findById(kycId)
                .orElseThrow(() -> new RuntimeException("KYC Request not found"));
        
        kyc.setStatus("APPROVED");
        kycRepository.save(kyc);

        // --- MAGIC HAPPENS HERE ---
        User user = kyc.getUser();
        
        // Check if account exists
        Account existingAccount = accountService.getAccountByUserId(user.getId());
        
        if (existingAccount == null) {
            // Case 1: No Account -> Create New SAVINGS Account (Pending)
            Account newAccount = accountService.createAccount(user.getId(), "SAVINGS");
            
            // Immediately Approve it (Activate & Generate Card)
            accountService.approveAccount(newAccount.getId());
        } else {
            // Case 2: Account exists (Pending) -> Just Approve it
            if ("PENDING".equals(existingAccount.getStatus())) {
                accountService.approveAccount(existingAccount.getId());
            }
        }
        // --------------------------

        return kyc;
    }

    // 5. Reject KYC
    public KycRequest rejectKyc(Long kycId) {
        KycRequest kyc = kycRepository.findById(kycId)
                .orElseThrow(() -> new RuntimeException("KYC Request not found"));
        kyc.setStatus("REJECTED");
        return kycRepository.save(kyc);
    }
}