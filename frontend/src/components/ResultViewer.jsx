import React from 'react';

const ResultViewer = ({ results }) => {
    if (!results) return null;

    return (
        <div className="result-viewer">
            <h3>Agent Results</h3>
            <div className="result-grid">
                {Object.entries(results.agentResults || {}).map(([type, code]) => (
                    <div key={type} className="result-card">
                        <div className="result-header">
                            <span className="result-type">
                                {type === 'frontend' && '⚛️ Frontend'}
                                {type === 'backend' && '🔧 Backend'}
                                {type === 'database' && '🗃️ Database'}
                                {type === 'tests' && '🧪 Tests'}
                            </span>
                        </div>
                        <div className="code-preview">
                            <pre>{code.substring(0, 200)}...</pre>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ResultViewer;