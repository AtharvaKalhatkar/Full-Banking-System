package com.bank.bank_system.model;

import jakarta.persistence.*;

@Entity
@Table(name = "kyc_requests")
public class KycRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    @Column(name = "pan_number") // Matches SQL logs
    private String panNumber;

    @Column(name = "aadhar_number") // Matches SQL logs
    private String aadharNumber;
    
    private String documentType; 
    
    @Column(name = "document_image_path") // Matches SQL logs
    private String documentImagePath; 
    
    private String status; 

    // --- Getters & Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getPanNumber() { return panNumber; }
    public void setPanNumber(String panNumber) { this.panNumber = panNumber; }

    public String getAadharNumber() { return aadharNumber; }
    public void setAadharNumber(String aadharNumber) { this.aadharNumber = aadharNumber; }

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }

    public String getDocumentImagePath() { return documentImagePath; }
    public void setDocumentImagePath(String documentImagePath) { this.documentImagePath = documentImagePath; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
