import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const SubmitKyc = () => {
    const [pan, setPan] = useState('');
    const [aadhar, setAadhar] = useState('');
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('Submitting... please wait.');

        // 1. Get User ID from Local Storage
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            navigate('/login');
            return;
        }

        // 2. Prepare Form Data (Required for File Uploads)
        const formData = new FormData();
        formData.append('userId', user.id);
        formData.append('pan', pan);
        formData.append('aadhar', aadhar);
        formData.append('image', file);

        try {
            // 3. Send to Backend
            await axios.post('http://localhost:8080/api/kyc/submit', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data' // Important for files!
                }
            });

            setMessage('✅ KYC Submitted Successfully! Waiting for Admin approval.');
            setTimeout(() => navigate('/user-dashboard'), 2000); // Redirect after 2 sec

        } catch (error) {
            console.error(error);
            setMessage('❌ Error submitting KYC. Please try again.');
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card shadow">
                        <div className="card-header bg-primary text-white">
                            <h4>📋 Submit KYC Documents</h4>
                        </div>
                        <div className="card-body">
                            {message && <div className={`alert ${message.includes('✅') ? 'alert-success' : 'alert-info'}`}>{message}</div>}
                            
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label>PAN Number</label>
                                    <input type="text" className="form-control" 
                                        value={pan} onChange={(e) => setPan(e.target.value)} 
                                        placeholder="ABCDE1234F" required />
                                </div>
                                <div className="mb-3">
                                    <label>Aadhaar Number</label>
                                    <input type="number" className="form-control" 
                                        value={aadhar} onChange={(e) => setAadhar(e.target.value)} 
                                        placeholder="12 Digit Number" required />
                                </div>
                                <div className="mb-3">
                                    <label>Upload ID Proof (Image)</label>
                                    <input type="file" className="form-control" 
                                        onChange={(e) => setFile(e.target.files[0])} 
                                        required />
                                </div>
                                <button type="submit" className="btn btn-success w-100">Submit Verification</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubmitKyc;