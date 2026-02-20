import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        bankLiquidity: 0,
        pendingKyc: 0,
        activeAccounts: 0,
        totalTransactions: 0
    });
    const [accounts, setAccounts] = useState([]); // Store list of all accounts
    const navigate = useNavigate();

    useEffect(() => {
        fetchDashboardData();
        fetchAllAccounts();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/admin/stats');
            setStats(res.data);
        } catch (error) {
            console.error("Error fetching stats");
        }
    };

    // New: Fetch all user accounts to display in table
    const fetchAllAccounts = async () => {
        try {
            // Ensure you have an endpoint like this in AdminController
            const res = await axios.get('http://localhost:8080/api/admin/accounts/all');
            setAccounts(res.data);
        } catch (error) {
            console.error("Error fetching accounts", error);
        }
    };

    // Logic to toggle freeze/unfreeze
    const toggleAccountStatus = async (accountId, currentStatus) => {
        const action = currentStatus === 'ACTIVE' ? 'freeze' : 'unfreeze';
        const confirmMsg = currentStatus === 'ACTIVE' 
            ? "Are you sure you want to FREEZE this account? The user won't be able to transact." 
            : "Are you sure you want to ACTIVATE this account?";

        if (window.confirm(confirmMsg)) {
            try {
                // Calls: /api/accounts/{id}/freeze or /api/accounts/{id}/unfreeze
                await axios.post(`http://localhost:8080/api/accounts/${accountId}/${action}`);
                alert(`Account ${action}d successfully!`);
                fetchAllAccounts(); // Refresh list
            } catch (error) {
                alert("Failed to update status. Check backend logs.");
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('admin');
        navigate('/login');
    };

    return (
        <div className="container-fluid bg-light min-vh-100 p-4 font-sans">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-5">
                <h2 className="fw-bold text-dark">👮‍♂️ Admin Dashboard</h2>
                <div>
                    <button className="btn btn-dark me-2" onClick={() => navigate('/admin-kyc')}>
                        📄 View KYC Requests
                    </button>
                    <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
                </div>
            </div>

            {/* Stats Cards (Existing) */}
            <div className="row g-4 mb-5">
                <div className="col-md-4">
                    <div className="card bg-primary text-white border-0 shadow-sm p-3">
                        <h5>Total Users</h5>
                        <h2 className="fw-bold">{stats.totalUsers}</h2>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-success text-white border-0 shadow-sm p-3">
                        <h5>Bank Liquidity</h5>
                        <h2 className="fw-bold">₹{stats.bankLiquidity.toLocaleString('en-IN')}</h2>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card bg-warning text-dark border-0 shadow-sm p-3">
                        <h5>Pending KYC</h5>
                        <h2 className="fw-bold">{stats.pendingKyc}</h2>
                    </div>
                </div>
            </div>

            {/* NEW: User Management Table */}
            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white py-3 border-0">
                    <h5 className="fw-bold m-0">👥 User Accounts Management</h5>
                </div>
                <div className="card-body p-0">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="ps-4">Account No</th>
                                    <th>User Name</th>
                                    <th>Balance</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {accounts.length > 0 ? (
                                    accounts.map((acc) => (
                                        <tr key={acc.id}>
                                            <td className="ps-4 fw-bold text-muted">{acc.accountNumber}</td>
                                            <td className="fw-bold">{acc.user?.username || "N/A"}</td>
                                            <td className="text-success fw-bold">₹{acc.balance.toLocaleString('en-IN')}</td>
                                            <td>
                                                <span className={`badge ${acc.status === 'ACTIVE' ? 'bg-success' : 'bg-danger'}`}>
                                                    {acc.status}
                                                </span>
                                            </td>
                                            <td>
                                                {acc.status === 'ACTIVE' ? (
                                                    <button 
                                                        className="btn btn-sm btn-outline-danger rounded-pill px-3"
                                                        onClick={() => toggleAccountStatus(acc.id, 'ACTIVE')}
                                                    >
                                                        🔒 Freeze
                                                    </button>
                                                ) : (
                                                    <button 
                                                        className="btn btn-sm btn-outline-success rounded-pill px-3"
                                                        onClick={() => toggleAccountStatus(acc.id, 'FROZEN')}
                                                    >
                                                        🔓 Unfreeze
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-4 text-muted">No accounts found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;