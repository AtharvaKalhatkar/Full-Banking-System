import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

const TransactionHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    const location = useLocation();
    const navigate = useNavigate();
    
    // Safety check: If page is refreshed manually, state might be lost
    const accNo = location.state?.accountNumber;

    useEffect(() => {
        if (!accNo) {
            setError("No account selected. Please go back to dashboard.");
            setLoading(false);
            return;
        }

        axios.get(`http://localhost:8080/api/transactions/history/${accNo}`)
            .then(res => {
                setHistory(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setError("Failed to load transactions.");
                setLoading(false);
            });
    }, [accNo]);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container mt-5">
            <div className="d-flex align-items-center mb-4">
                <button className="btn btn-light rounded-circle shadow-sm me-3" onClick={() => navigate(-1)}>←</button>
                <h3 className="m-0 fw-bold">📜 Transaction History</h3>
            </div>

            {error ? (
                <div className="alert alert-danger rounded-4">{error}</div>
            ) : history.length === 0 ? (
                <div className="text-center p-5 bg-light rounded-4">
                    <h1 className="text-muted mb-3">📭</h1>
                    <h5 className="text-muted">No transactions found yet.</h5>
                </div>
            ) : (
                <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="bg-primary text-white">
                                <tr>
                                    <th className="py-3 ps-4">Date</th>
                                    <th className="py-3">Details</th>
                                    <th className="py-3">Type</th>
                                    <th className="py-3 text-end pe-4">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((tx) => {
                                    // SAFE CHECK: backend might send nested objects (sourceAccount: { accountNumber: ... })
                                    // or flat fields depending on your entity setup.
                                    const senderAcc = tx.sourceAccount?.accountNumber || tx.senderAccountNumber || 'Unknown';
                                    const receiverAcc = tx.targetAccount?.accountNumber || tx.receiverAccountNumber || 'Unknown';
                                    
                                    const isDebit = senderAcc === accNo;

                                    return (
                                        <tr key={tx.id}>
                                            <td className="ps-4 text-muted small">
                                                {new Date(tx.transactionDate).toLocaleString()}
                                            </td>
                                            <td>
                                                <div className="fw-bold text-dark">
                                                    {isDebit ? `To: ${receiverAcc}` : `From: ${senderAcc}`}
                                                </div>
                                                <small className="text-muted">ID: #{tx.id}</small>
                                            </td>
                                            <td>
                                                <span className={`badge rounded-pill ${isDebit ? 'bg-warning text-dark' : 'bg-success'}`}>
                                                    {isDebit ? 'DEBIT' : 'CREDIT'}
                                                </span>
                                            </td>
                                            <td className={`text-end pe-4 fw-bold ${isDebit ? "text-danger" : "text-success"}`}>
                                                {isDebit ? "-" : "+"} ₹{tx.amount.toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TransactionHistory;