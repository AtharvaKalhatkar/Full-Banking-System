import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import SubmitKyc from './pages/SubmitKyc';
import Register from './pages/Register';
import AdminKyc from './pages/AdminKyc';
import ReviewKyc from './pages/ReviewKyc';
import TransferMoney from './pages/TransferMoney';
import TransactionHistory from './pages/TransactionHistory';
import DebitCardView from './pages/DebitCard'; // Re-enabled
import Chatbot from './pages/Chatbot';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/submit-kyc" element={<SubmitKyc />} />
          <Route path="/transfer" element={<TransferMoney />} />
          <Route path="/transactions" element={<TransactionHistory />} />
          <Route path="/debit-card" element={<DebitCardView />} />
          
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin-kyc" element={<AdminKyc />} />
          <Route path="/review-kyc/:id" element={<ReviewKyc />} />
        </Routes>

        {/* Floating Chatbot stays visible across all routes */}
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;