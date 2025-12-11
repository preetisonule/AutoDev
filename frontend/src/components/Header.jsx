import React from 'react';

const Header = () => {
    return (
        <header className="header">
            <div className="header-left">
                <h1>🚀 MERN Stack Generator</h1>
                <p className="subtitle">AI-powered full-stack website generation with GPT-4o-mini</p>
            </div>
            <div className="header-right">
                <div className="status-indicator">
                    <span className="status-dot"></span>
                    <span>API Connected</span>
                </div>
            </div>
        </header>
    );
};

export default Header;