import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom'; // <--- Imported Link

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await axios.post('http://localhost:8080/api/users/login', {
                username: username,
                password: password
            });

            // Save user data to browser storage
            localStorage.setItem('user', JSON.stringify(response.data));

            // Redirect based on Role
            if (response.data.role === 'ADMIN') {
                navigate('/admin-dashboard');
            } else {
                navigate('/user-dashboard');
            }

        } catch (err) {
            setError('Invalid Username or Password');
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-4">
                    <div className="card shadow p-4">
                        <h3 className="text-center mb-4">🏦 Neo-Bank Login</h3>
                        
                        {error && <div className="alert alert-danger">{error}</div>}
                        
                        <form onSubmit={handleLogin}>
                            <div className="mb-3">
                                <label>Username</label>
                                <input type="text" className="form-control" 
                                    value={username} onChange={(e) => setUsername(e.target.value)} required />
                            </div>
                            <div className="mb-3">
                                <label>Password</label>
                                <input type="password" className="form-control" 
                                    value={password} onChange={(e) => setPassword(e.target.value)} required />
                            </div>
                            <button type="submit" className="btn btn-primary w-100">Login</button>
                        </form>

                        {/* --- NEW REGISTER LINK --- */}
                        <div className="text-center mt-3">
                            <p className="mb-0">Don't have an account?</p>
                            <Link to="/register" className="text-decoration-none fw-bold">Register Now</Link>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;