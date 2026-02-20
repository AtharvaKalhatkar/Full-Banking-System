import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../DebitCard.css'; 

const DebitCardView = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isFlipped, setIsFlipped] = useState(false);
    const [isFrozen, setIsFrozen] = useState(false);
    
    const username = location.state?.username || "SAMRAT";
    const accountId = location.state?.accountId;
    const lastFour = "1234"; 

    const handleFreeze = async () => {
        try {
            await axios.post(`http://localhost:8080/api/accounts/${accountId}/freeze`);
            setIsFrozen(true);
        } catch (error) {
            alert("Failed to freeze card.");
        }
    };

    return (
        <div className="premium-card-page">
            {/* Background Decorative Elements to fill space */}
            <div className="bg-blob blob-1"></div>
            <div className="bg-blob blob-2"></div>
            
            <div className="container py-5">
                <div className="text-center mb-5">
                    <h2 className="fw-bold text-dark">Manage Your Card</h2>
                    <p className="text-muted">Tap the card to view security details or flip it over.</p>
                </div>

                <div className="d-flex flex-column align-items-center justify-content-center">
                    <div 
                        className={`flip-card ${isFlipped ? 'flipped' : ''} ${isFrozen ? 'frozen-card' : ''}`} 
                        onClick={() => !isFrozen && setIsFlipped(!isFlipped)}
                    >
                        <div className="flip-card-inner">
                            {/* FRONT SIDE */}
                            <div className="flip-card-front shadow-2xl">
                                {isFrozen && <div className="frozen-stamp">FROZEN</div>}
                                <div className="glass-overlay"></div>
                                <div className="card-content p-4">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <span className="bank-brand-premium">NEO-BANK <span className="text-info">PREMIUM</span></span>
                                        <div className="wifi-icon">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M12 21l-12-18h24z"/></svg>
                                        </div>
                                    </div>
                                    
                                    <div className="gold-chip mt-4"></div>
                                    
                                    <h3 className="card-number-display mt-4">
                                        4532 8841 0092 <span className="text-warning">{lastFour}</span>
                                    </h3>

                                    <div className="d-flex justify-content-between align-items-end mt-4">
                                        <div>
                                            <label className="card-label">CARD HOLDER</label>
                                            <div className="card-info-text text-uppercase">{username}</div>
                                        </div>
                                        <div className="text-end">
                                            <label className="card-label">VALID THRU</label>
                                            <div className="card-info-text">12/29</div>
                                        </div>
                                        <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="mc" width="50" className="mc-logo" />
                                    </div>
                                </div>
                            </div>

                            {/* BACK SIDE */}
                            <div className="flip-card-back shadow-2xl">
                                <div className="mag-strip mt-4"></div>
                                <div className="p-4">
                                    <div className="cvv-bar d-flex align-items-center justify-content-end px-3">
                                        <span className="cvv-text text-dark fw-bold">884</span>
                                    </div>
                                    <div className="mt-4 small-text text-start opacity-50">
                                        This card is property of Neo-Bank. Use is governed by the Cardmember Agreement. 
                                        If found, please return to any Neo-Bank branch.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-5 d-flex gap-3">
                        <button className="btn btn-dark btn-lg px-4 rounded-pill" onClick={() => navigate(-1)}>
                            ← Dashboard
                        </button>
                        <button 
                            className={`btn btn-lg px-4 rounded-pill ${isFrozen ? 'btn-danger' : 'btn-outline-danger'}`}
                            onClick={handleFreeze}
                            disabled={isFrozen}
                        >
                            {isFrozen ? "❄️ Card Inactive" : "🔒 Freeze Card"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DebitCardView;