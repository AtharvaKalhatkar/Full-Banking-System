import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import './Transfer.css'; // Import the new CSS

const TransferMoney = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const fromAccountId = location.state?.fromAccountId;

    const [formData, setFormData] = useState({
        accNo: '',
        reAccNo: '',
        holderName: '', // Now a manual input
        ifsc: '',
        amount: ''
    });
    
    const [isMatching, setIsMatching] = useState(false);

    // Only check if account numbers match
    useEffect(() => {
        if (formData.accNo && formData.accNo === formData.reAccNo) {
            setIsMatching(true);
        } else {
            setIsMatching(false);
        }
    }, [formData.accNo, formData.reAccNo]);

    const handleTransfer = async (e) => {
        e.preventDefault();
        if (!isMatching) return alert("Account numbers do not match!");
        
        try {
            await axios.post('http://localhost:8080/api/account/transfer', {
                fromAccountId: fromAccountId,
                toAccountNumber: formData.accNo,
                amount: formData.amount,
                ifsc: formData.ifsc
                // Note: holderName is usually not needed by backend for transfer logic, 
                // but sent if your API requires it for records.
            });
            alert("✅ Transfer Successful!");
            navigate('/user-dashboard');
        } catch (error) {
            alert(error.response?.data || "Transfer Failed");
        }
    };

    return (
        <div className="transfer-page">
            <div className="transfer-card animate__animated animate__fadeInUp">
                
                {/* Header */}
                <div className="transfer-header">
                    <button className="btn btn-sm btn-light bg-white bg-opacity-25 border-0 text-white float-start rounded-circle" onClick={() => navigate(-1)}>←</button>
                    <h3 className="fw-bold m-0">Send Money</h3>
                    <p className="small mb-0 opacity-75">Secure 256-bit Encrypted Transfer</p>
                </div>

                <div className="card-body p-4 p-md-5">
                    <form onSubmit={handleTransfer}>
                        
                        {/* Account Number Section */}
                        <div className="row g-3 mb-3">
                            <div className="col-12">
                                <label className="form-label fw-bold text-muted small text-uppercase">Recipient Account</label>
                                <input 
                                    type="password" 
                                    className="form-control custom-input" 
                                    placeholder="Enter Account Number"
                                    onChange={(e) => setFormData({...formData, accNo: e.target.value})} 
                                    required 
                                />
                            </div>
                            <div className="col-12 position-relative">
                                <input 
                                    type="text" 
                                    className={`form-control custom-input ${isMatching && formData.reAccNo ? 'border-success' : ''}`} 
                                    placeholder="Re-enter Account Number"
                                    onChange={(e) => setFormData({...formData, reAccNo: e.target.value})} 
                                    required 
                                />
                                {isMatching && formData.reAccNo && (
                                    <span className="status-icon text-success">✔</span>
                                )}
                            </div>
                        </div>

                        {/* Manual Holder Name Input (Requested Change) */}
                        <div className="mb-3">
                            <label className="form-label fw-bold text-muted small text-uppercase">Account Holder Name</label>
                            <input 
                                type="text" 
                                className="form-control custom-input" 
                                placeholder="Enter Beneficiary Name"
                                onChange={(e) => setFormData({...formData, holderName: e.target.value})} 
                                required 
                            />
                        </div>

                        {/* IFSC Code */}
                        <div className="mb-4">
                            <label className="form-label fw-bold text-muted small text-uppercase">IFSC Code</label>
                            <input 
                                type="text" 
                                className="form-control custom-input text-uppercase" 
                                placeholder="e.g. BANK000123"
                                onChange={(e) => setFormData({...formData, ifsc: e.target.value})} 
                                required 
                            />
                        </div>

                        {/* Amount Section */}
                        <div className="mb-4">
                            <label className="form-label fw-bold text-muted small text-uppercase">Amount to Transfer</label>
                            <div className="amount-input-group d-flex align-items-center">
                                <span className="h3 mb-0 text-muted me-2">₹</span>
                                <input 
                                    type="number" 
                                    className="form-control border-0 bg-transparent h2 mb-0 fw-bold text-dark p-0" 
                                    placeholder="0"
                                    onChange={(e) => setFormData({...formData, amount: e.target.value})} 
                                    required 
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary w-100 btn-transfer rounded-pill fw-bold text-white shadow-sm"
                            disabled={!isMatching}
                        >
                            Pay Securely
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
};

export default TransferMoney;