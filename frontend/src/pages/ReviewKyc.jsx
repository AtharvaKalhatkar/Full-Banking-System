import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const ReviewKyc = () => {
    const { id } = useParams();
    const [kyc, setKyc] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        axios.get(`http://localhost:8080/api/kyc/details/${id}`)
            .then(res => setKyc(res.data))
            .catch(err => console.error(err));
    }, [id]);

    const handleAction = async (status) => {
        const url = status === 'APPROVED' 
            ? `http://localhost:8080/api/admin/approve-kyc/${id}`
            : `http://localhost:8080/api/admin/reject-kyc/${id}`;
        
        await axios.post(url);
        alert(`KYC ${status}`);
        navigate('/admin-kyc');
    };

    if (!kyc) return <p>Loading details...</p>;

    return (
        <div className="container mt-5">
            <div className="card shadow">
                <div className="card-header bg-dark text-white">
                    <h4>📝 Reviewing KYC for: {kyc.user?.username}</h4>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-6">
                            <p><strong>PAN:</strong> {kyc.pan}</p>
                            <p><strong>Aadhaar:</strong> {kyc.aadhar}</p>
                            <p><strong>Status:</strong> {kyc.status}</p>
                        </div>
                        <div className="col-md-6 text-center">
                            <h6>ID Proof Document:</h6>
                            {/* Shows the actual image uploaded by the user */}
                            <img src={`http://localhost:8080/api/kyc/view/${id}`} 
                                 alt="KYC Proof" className="img-fluid border" style={{maxHeight: '300px'}} />
                        </div>
                    </div>
                    <div className="mt-4 d-flex gap-3">
                        <button className="btn btn-success px-4" onClick={() => handleAction('APPROVED')}>✅ Approve</button>
                        <button className="btn btn-danger px-4" onClick={() => handleAction('REJECTED')}>❌ Reject</button>
                        <button className="btn btn-secondary" onClick={() => navigate('/admin-kyc')}>Back</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewKyc;