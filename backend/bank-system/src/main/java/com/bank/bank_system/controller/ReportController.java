package com.bank.bank_system.controller;

import com.bank.bank_system.model.Transaction;
import com.bank.bank_system.repository.TransactionRepository;
import com.bank.bank_system.service.PdfService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource; // <--- IMPORTANT IMPORT
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private PdfService pdfService;

    @GetMapping("/download")
    // Changed <InputStreamResource> to <Resource> to fix the type error
    public ResponseEntity<Resource> downloadStatement(
            @RequestParam Long userId,
            @RequestParam String startDate,
            @RequestParam String endDate) {

        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);

        // Fetch Transactions
        List<Transaction> transactions = transactionRepository.findByUserId(userId).stream()
                .filter(t -> !t.getTransactionDate().isBefore(start) && !t.getTransactionDate().isAfter(end))
                .toList();

        // Generate PDF
        ByteArrayInputStream pdf = pdfService.generateTransactionPdf(transactions, "Bank Statement");

        // Set Headers (Download Filename)
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "inline; filename=statement.pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(pdf));
    }
}