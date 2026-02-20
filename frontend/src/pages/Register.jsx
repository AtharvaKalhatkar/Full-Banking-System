import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: ''
    });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
        alert("Passwords don't match!");
        return;
    }

    try {
        const response = await axios.post('http://localhost:8080/api/users/register', {
            username: formData.username,
            password: formData.password,
            role: "ROLE_USER" // Matches the database format
        });
        
        alert("Registration Successful! Please Login.");
        navigate('/login');

    } catch (error) {
        // This pulls the EXACT error message from your Java Backend
        const errorMessage = error.response?.data || "Server is not responding";
        alert("Registration Failed: " + errorMessage);
        console.error("Backend Error Detail:", error.response);
    }
};

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-4">
                    <div className="card shadow p-4">
                        <h3 className="text-center mb-4">📝 Create Account</h3>
                        <form onSubmit={handleRegister}>
                            <div className="mb-3">
                                <label>Username</label>
                                <input type="text" name="username" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Password</label>
                                <input type="password" name="password" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Confirm Password</label>
                                <input type="password" name="confirmPassword" className="form-control" onChange={handleChange} required />
                            </div>
                            <button type="submit" className="btn btn-success w-100">Sign Up</button>
                        </form>
                        
                        {/* Link back to Login */}
                        <div className="text-center mt-3">
                            <p>Already have an account? <Link to="/login" className="fw-bold">Login here</Link></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;