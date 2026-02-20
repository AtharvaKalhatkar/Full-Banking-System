import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
    const [user, setUser] = useState(null);
    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showBalance, setShowBalance] = useState(true);
    const navigate = useNavigate();

    // Mock data to fill the UI (Replace with real API calls later if needed)
    const recentTransactions = [
        { id: 1, type: 'DEBIT', name: 'Netflix Subscription', date: 'Today, 10:00 AM', amount: 499 },
        { id: 2, type: 'CREDIT', name: 'Salary Received', date: 'Yesterday, 6:00 PM', amount: 45000 },
        { id: 3, type: 'DEBIT', name: 'Starbucks Coffee', date: '20 Feb, 9:30 AM', amount: 350 },
    ];

    const quickContacts = [
        { name: 'Alex', color: 'bg-danger' },
        { name: 'Sam', color: 'bg-warning' },
        { name: 'Mom', color: 'bg-info' },
        { name: 'Dad', color: 'bg-success' },
    ];

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(storedUser);

        const fetchAccount = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/api/accounts/user/${storedUser.id}`);
                setAccount(response.data);
            } catch (error) {
                console.error("Account error or KYC pending.");
            } finally {
                setLoading(false);
            }
        };
        fetchAccount();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="bg-light min-vh-100 font-sans">
            {/* Navbar */}
            <nav className="navbar navbar-dark bg-primary shadow-sm mb-4">
                <div className="container">
                    <span className="navbar-brand fw-bold d-flex align-items-center">
                        🏦 Neo-Bank <span className="badge bg-white text-primary ms-2" style={{fontSize: '0.7rem'}}>DIGITAL</span>
                    </span>
                    <button className="btn btn-sm btn-light fw-bold rounded-pill px-3" onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            <div className="container pb-5">
                <div className="row mb-4">
                    <div className="col-12">
                        <h2 className="fw-bold">Good {new Date().getHours() < 12 ? 'Morning' : 'Evening'}, <span className="text-primary">{user?.username}</span>! 👋</h2>
                        <p className="text-muted">Here's what's happening with your money today.</p>
                    </div>
                </div>

                {account ? (
                    <div className="row g-4">
                        {/* LEFT COLUMN: Main Info */}
                        <div className="col-lg-8">
                            
                            {/* 1. BALANCE CARD */}
                            <div className="card border-0 shadow-lg bg-dark text-white rounded-4 overflow-hidden mb-4 position-relative">
                                {/* Decor circles */}
                                <div style={{position:'absolute', top:'-50px', right:'-50px', width:'200px', height:'200px', background:'rgba(255,255,255,0.05)', borderRadius:'50%'}}></div>
                                <div style={{position:'absolute', bottom:'-80px', left:'-50px', width:'250px', height:'250px', background:'rgba(255,255,255,0.05)', borderRadius:'50%'}}></div>
                                
                                <div className="card-body p-5 position-relative">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <p className="text-uppercase small mb-1 opacity-75 letter-spacing-2">Total Balance</p>
                                            <div className="d-flex align-items-center">
                                                <h1 className="display-4 fw-bold mb-0 me-3">
                                                    {showBalance ? `₹ ${account.balance.toLocaleString('en-IN')}` : '₹ ••••••••'}
                                                </h1>
                                                <button className="btn btn-link text-white p-0" onClick={() => setShowBalance(!showBalance)}>
                                                    {showBalance ? <span style={{fontSize:'1.2rem'}}>🙈</span> : <span style={{fontSize:'1.2rem'}}>👁️</span>}
                                                </button>
                                            </div>
                                        </div>
                                        <span className={`badge ${account.status === 'ACTIVE' ? 'bg-success' : 'bg-warning'} px-3 py-2 rounded-pill`}>
                                            {account.status || 'ACTIVE'}
                                        </span>
                                    </div>
                                    <div className="mt-5 d-flex justify-content-between align-items-end">
                                        <div>
                                            <p className="small mb-0 opacity-50">Account Number</p>
                                            <p className="fw-bold mb-0 font-monospace" style={{letterSpacing:'1px'}}>{account.accountNumber}</p>
                                        </div>
                                        <div className="text-end">
                                            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" width="40" style={{opacity: 0.8}} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 2. SPENDING INSIGHTS (New Section) */}
                            <div className="row mb-4">
                                <div className="col-md-6">
                                    <div className="card border-0 shadow-sm rounded-4 h-100">
                                        <div className="card-body p-4">
                                            <h6 className="fw-bold mb-3">Monthly Budget</h6>
                                            <div className="d-flex justify-content-between small mb-1">
                                                <span className="text-muted">Spent</span>
                                                <span className="fw-bold">₹12,400 / ₹20,000</span>
                                            </div>
                                            <div className="progress" style={{height: '8px'}}>
                                                <div className="progress-bar bg-primary" style={{width: '62%'}}></div>
                                            </div>
                                            <div className="mt-4">
                                                <small className="text-success fw-bold">▼ 12% </small>
                                                <small className="text-muted">less than last month</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 mt-3 mt-md-0">
                                    <div className="card border-0 shadow-sm rounded-4 h-100 bg-primary text-white">
                                        <div className="card-body p-4 d-flex flex-column justify-content-between">
                                            <div>
                                                <h6 className="fw-bold opacity-75">Savings Goal</h6>
                                                <h3 className="fw-bold mt-2">₹ 50,000</h3>
                                                <p className="small opacity-75">for "New Laptop"</p>
                                            </div>
                                            <div className="progress bg-white bg-opacity-25" style={{height: '6px'}}>
                                                <div className="progress-bar bg-white" style={{width: '45%'}}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 3. RECENT TRANSACTIONS (New Section) */}
                            <div className="card border-0 shadow-sm rounded-4">
                                <div className="card-header bg-white border-0 pt-4 px-4 pb-0 d-flex justify-content-between align-items-center">
                                    <h5 className="fw-bold mb-0">Recent Activity</h5>
                                    <button className="btn btn-sm btn-light text-primary fw-bold" onClick={() => navigate('/transactions', { state: { accountNumber: account.accountNumber } })}>View All</button>
                                </div>
                                <div className="card-body p-4">
                                    {recentTransactions.map(tx => (
                                        <div key={tx.id} className="d-flex justify-content-between align-items-center mb-4 last-child-mb-0">
                                            <div className="d-flex align-items-center">
                                                <div className={`rounded-circle d-flex align-items-center justify-content-center me-3 ${tx.type === 'CREDIT' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`} style={{width:'45px', height:'45px'}}>
                                                    {tx.type === 'CREDIT' ? '↓' : '↑'}
                                                </div>
                                                <div>
                                                    <h6 className="mb-0 fw-bold">{tx.name}</h6>
                                                    <small className="text-muted">{tx.date}</small>
                                                </div>
                                            </div>
                                            <span className={`fw-bold ${tx.type === 'CREDIT' ? 'text-success' : 'text-dark'}`}>
                                                {tx.type === 'CREDIT' ? '+' : '-'} ₹{tx.amount}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>

                        {/* RIGHT COLUMN: Sidebar */}
                        <div className="col-lg-4">
                            
                            {/* 4. QUICK TRANSFER (New Section) */}
                            <div className="card border-0 shadow-sm rounded-4 mb-4">
                                <div className="card-body p-4">
                                    <h6 className="fw-bold mb-3">Quick Send</h6>
                                    <div className="d-flex gap-3 overflow-auto pb-2">
                                        <div className="text-center">
                                            <div className="rounded-circle bg-light border border-2 border-dashed d-flex align-items-center justify-content-center mb-1" style={{width:'50px', height:'50px', cursor:'pointer'}} onClick={() => navigate('/transfer', { state: { fromAccountId: account.id } })}>+</div>
                                            <small className="text-muted" style={{fontSize:'0.75rem'}}>Add</small>
                                        </div>
                                        {quickContacts.map((contact, i) => (
                                            <div key={i} className="text-center" style={{cursor:'pointer'}} onClick={() => navigate('/transfer', { state: { fromAccountId: account.id } })}>
                                                <div className={`rounded-circle ${contact.color} text-white d-flex align-items-center justify-content-center mb-1`} style={{width:'50px', height:'50px'}}>{contact.name[0]}</div>
                                                <small className="text-muted" style={{fontSize:'0.75rem'}}>{contact.name}</small>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* 5. MAIN ACTIONS */}
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body p-4">
                                    <h5 className="fw-bold mb-4">Menu</h5>
                                    <div className="d-grid gap-3">
                                        <button 
                                            className="btn btn-success btn-lg py-3 rounded-4 shadow-sm d-flex align-items-center justify-content-center"
                                            onClick={() => navigate('/transfer', { state: { fromAccountId: account.id } })}
                                        >
                                            <span className="me-2">💸</span> Transfer Money
                                        </button>

                                        <button 
                                            className="btn btn-white border btn-lg py-3 rounded-4 d-flex align-items-center justify-content-center hover-bg-light"
                                            onClick={() => navigate('/transactions', { state: { accountNumber: account.accountNumber } })}
                                        >
                                            <span className="me-2">📜</span> History
                                        </button>

                                        <button 
                                            className="btn btn-white border btn-lg py-3 rounded-4 d-flex align-items-center justify-content-center hover-bg-light"
                                            onClick={() => navigate('/debit-card', { state: { username: user.username, accountId: account.id } })}
                                        >
                                            <span className="me-2">💳</span> My Cards
                                        </button>
                                        
                                        <div className="p-3 bg-light rounded-4 mt-2">
                                            <small className="text-muted d-block mb-1">Need help?</small>
                                            <small className="fw-bold text-primary" style={{cursor:'pointer'}}>Contact Support →</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
                        <h1 className="display-1 text-warning mb-4">⏳</h1>
                        <h3>KYC Verification Required</h3>
                        <p className="text-muted mb-4">Complete your verification to unlock full banking features.</p>
                        <button className="btn btn-primary btn-lg px-5 rounded-pill" onClick={() => navigate('/submit-kyc')}>Complete KYC Now</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;