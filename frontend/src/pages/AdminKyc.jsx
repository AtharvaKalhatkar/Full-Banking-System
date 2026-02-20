import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminKyc = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // 1. Fetch all pending KYC requests when the page loads
    useEffect(() => {
        fetchPendingKyc();
    }, []);

    const fetchPendingKyc = async () => {
        try {
            // Using the endpoint that returns full KycRequest objects
            const response = await axios.get('http://localhost:8080/api/kyc/pending');
            setRequests(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching KYC:", error);
            setLoading(false);
        }
    };

    // 2. Approve Function
    const handleApprove = async (id) => {
        try {
            // This calls your AdminController endpoint which triggers account creation
            await axios.post(`http://localhost:8080/api/admin/approve-kyc/${id}`);
            alert("✅ KYC Approved! Account Created.");
            fetchPendingKyc(); // Refresh the list to remove the approved row
        } catch (error) {
            alert("❌ Approval failed.");
        }
    };

    // 3. Reject Function
    const handleReject = async (id) => {
        try {
            await axios.post(`http://localhost:8080/api/admin/reject-kyc/${id}`);
            alert("❌ KYC Rejected.");
            fetchPendingKyc(); // Refresh the list
        } catch (error) {
            alert("❌ Rejection failed.");
        }
    };

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>📋 Pending KYC Approvals</h3>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin-dashboard')}>
                    Back to Dashboard
                </button>
            </div>
            <hr />
            
            {loading ? (
                <div className="text-center mt-5">
                    <div className="spinner-border text-primary" role="status"></div>
                    <p className="mt-2">Loading pending requests...</p>
                </div>
            ) : requests.length === 0 ? (
                <div className="alert alert-info text-center">No pending requests! 🎉</div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover shadow-sm text-center align-middle">
                        <thead className="table-dark">
                            <tr>
                                <th>Name</th>
                                <th>PAN Number</th>
                                <th>Aadhaar Number</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map((req) => (
                                <tr key={req.id}>
                                    {/* Displays username from the nested User object */}
                                    <td className="fw-bold">{req.user?.username || "N/A"}</td>
                                    
                                    {/* FIXED: Using camelCase names to match your Java KycRequest model */}
                                    <td>{req.panNumber}</td> 
                                    <td>{req.aadharNumber}</td>
                                    
                                    <td>
                                        <span className="badge bg-warning text-dark px-3 py-2">
                                            {req.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="d-flex justify-content-center gap-2">
                                            {/* Navigate to the dedicated Review page to see the document image */}
                                            <button 
                                                className="btn btn-info btn-sm" 
                                                onClick={() => navigate(`/review-kyc/${req.id}`)}
                                            >
                                                📂 Open
                                            </button>
                                            
                                            <button 
                                                className="btn btn-success btn-sm" 
                                                onClick={() => handleApprove(req.id)}
                                            >
                                                Approve
                                            </button>
                                            
                                            <button 
                                                className="btn btn-danger btn-sm" 
                                                onClick={() => handleReject(req.id)}
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminKyc;