import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './Chatbot.css'; 

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "👋 Hi! I'm Neo. Ask me about your balance, loans, or say 'Help'.", sender: 'bot' }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom whenever messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping, isOpen]);

    const handleSend = async (text = input) => {
        if (!text.trim()) return;

        const storedUser = JSON.parse(localStorage.getItem('user'));
        
        // --- 1. HANDLE UNAUTHENTICATED USER ---
        if (!storedUser) {
            setMessages(prev => [
                ...prev, 
                { text: text, sender: 'user' },
                { text: "Please login first to access banking features.", sender: 'bot' }
            ]);
            setInput("");
            return;
        }

        // --- 2. ADD USER MESSAGE ---
        const newMessages = [...messages, { text: text, sender: 'user' }];
        setMessages(newMessages);
        setInput("");
        setIsTyping(true);

        try {
            // --- 3. CALL BACKEND ---
            const res = await axios.post(`http://localhost:8080/api/chat/ask?userId=${storedUser.id}`, {
                question: text
            });
            
            // --- 4. ADD BOT RESPONSE ---
            setMessages(prev => [...prev, { text: res.data, sender: 'bot' }]);
        } catch (error) {
            setMessages(prev => [...prev, { text: "I'm having trouble connecting to the bank server. Please try again later.", sender: 'bot' }]);
        } finally {
            setIsTyping(false);
        }
    };

    // Helper to render messages with clickable links
    const renderMessageText = (text) => {
        if (text.includes("http")) {
            const parts = text.split(/(http\S+)/g);
            return (
                <span>
                    {parts.map((part, i) => 
                        part.match(/http\S+/) ? (
                            <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-white text-decoration-underline fw-bold">
                                Download/View Link
                            </a>
                        ) : part
                    )}
                </span>
            );
        }
        return text;
    };

    const QuickReplies = [
        "💰 Check Balance",
        "📊 Spending Analysis",
        "💳 Lost Card",
        "📄 Statement",
    ];

    return (
        <>
            {/* Main Chat Window */}
            {isOpen && (
                <div className="chat-window">
                    {/* Header */}
                    <div className="chat-header">
                        <div className="d-flex align-items-center">
                            <div className="bot-avatar">🤖</div>
                            <div>
                                <h6 className="m-0 fw-bold">Neo Assistant</h6>
                                <small style={{opacity: 0.8, fontSize: '10px'}}>Online • Smart Banking</small>
                            </div>
                        </div>
                        <button className="btn-close btn-close-white" onClick={() => setIsOpen(false)}></button>
                    </div>

                    {/* Chat Body */}
                    <div className="chat-body">
                        {messages.map((m, i) => (
                            <div key={i} className={`message ${m.sender === 'user' ? 'user-msg' : 'bot-msg'}`}>
                                {m.sender === 'bot' ? renderMessageText(m.text) : m.text}
                            </div>
                        ))}
                        {isTyping && (
                            <div className="message bot-msg typing-indicator">
                                <span>.</span><span>.</span><span>.</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Actions Scroll */}
                    <div className="quick-actions">
                        {QuickReplies.map((action, index) => (
                            <div 
                                key={index} 
                                className="action-chip" 
                                onClick={() => handleSend(action)}
                            >
                                {action}
                            </div>
                        ))}
                    </div>

                    {/* Footer Input */}
                    <div className="chat-footer">
                        <input 
                            type="text" 
                            className="chat-input" 
                            placeholder="Type a message..."
                            value={input} 
                            onChange={(e) => setInput(e.target.value)} 
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()} 
                        />
                        <button className="send-btn" onClick={() => handleSend()}>
                            ➤
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Trigger Button */}
            {!isOpen && (
                <button className="chatbot-trigger" onClick={() => setIsOpen(true)}>
                    💬
                </button>
            )}
        </>
    );
};

export default Chatbot;