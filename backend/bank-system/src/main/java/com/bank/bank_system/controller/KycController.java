package com.bank.bank_system.controller;

import com.bank.bank_system.model.KycRequest;
import com.bank.bank_system.repository.KycRepository;
import com.bank.bank_system.service.KycService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/kyc")
@CrossOrigin(origins = "http://localhost:5173")
public class KycController {

    @Autowired
    private KycService kycService;

    @Autowired
    private KycRepository kycRepository;

    // 1. User Submits KYC
    @PostMapping("/submit")
    public ResponseEntity<String> submitKyc(
            @RequestParam("userId") Long userId,
            @RequestParam("pan") String pan,
            @RequestParam("aadhar") String aadhar,
            @RequestParam("image") MultipartFile file) {
        try {
            kycService.submitKyc(userId, pan, aadhar, file);
            return ResponseEntity.ok("KYC Submitted Successfully! Status: PENDING");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    // 2. Admin Views List of Pending Requests
    @GetMapping("/pending")
    public ResponseEntity<List<KycRequest>> getPendingKycs() {
        return ResponseEntity.ok(kycService.getPendingKycs());
    }

    // 3. Admin Views Full Details of ONE Request (For "Open" button)
    @GetMapping("/details/{id}")
    public ResponseEntity<KycRequest> getKycDetails(@PathVariable Long id) {
        return kycRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 4. Admin Views the Uploaded ID Image
  @GetMapping("/view/{id}")
public ResponseEntity<org.springframework.core.io.Resource> viewKycImage(@PathVariable Long id) {
    KycRequest kyc = kycRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("KYC Request not found"));

    try {
        // This reads the actual file from the path saved in your database
        java.nio.file.Path path = java.nio.file.Paths.get(kyc.getDocumentImagePath());
        org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(path.toUri());

        if (resource.exists()) {
            return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG) // Standard for most ID proofs
                .body(resource);
        } else {
            return ResponseEntity.notFound().build();
        }
    } catch (Exception e) {
        return ResponseEntity.internalServerError().build();
    }
}

    // 5. Approve KYC
    @PostMapping("/{id}/approve")
    public ResponseEntity<String> approveKyc(@PathVariable Long id) {
        kycService.approveKyc(id);
        return ResponseEntity.ok("KYC Approved! Account & Card Auto-Generated.");
    }

    // 6. Reject KYC
    @PostMapping("/{id}/reject")
    public ResponseEntity<String> rejectKyc(@PathVariable Long id) {
        kycService.rejectKyc(id);
        return ResponseEntity.ok("KYC Rejected. User needs to re-upload.");
    }

    // 7. User Checks Status
    @GetMapping("/status/{userId}")
    public ResponseEntity<Map<String, String>> getKycStatus(@PathVariable Long userId) {
        String status = kycService.getKycStatus(userId);
        return ResponseEntity.ok(Map.of("status", status));
    }
}