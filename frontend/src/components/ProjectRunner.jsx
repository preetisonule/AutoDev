import React, { useState, useEffect } from 'react';

const ProjectRunner = ({ storyId, projectPath, story }) => {
    const [status, setStatus] = useState('idle');
    const [output, setOutput] = useState('');
    const [processes, setProcesses] = useState({});
    const [backendUrl, setBackendUrl] = useState('');
    const [frontendUrl, setFrontendUrl] = useState('');

    // Safe access to story properties
    const storyTitle = story?.title || 'Project';
    const storyDescription = story?.description || '';

    const compileProject = async () => {
        setStatus('compiling');
        setOutput('Compiling project...\n');

        try {
            const response = await fetch(`http://localhost:3333/compile/${storyId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'compile' })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setOutput(prev => prev + '✅ ' + (data.result?.message || 'Compilation successful') + '\n');
            setStatus('compiled');
        } catch (error) {
            setOutput(prev => prev + '❌ ' + error.message + '\n');
            setStatus('error');
        }
    };

    const startBackend = async () => {
        setStatus('starting-backend');
        setOutput(prev => prev + 'Starting backend server...\n');

        try {
            const response = await fetch(`http://localhost:3333/compile/${storyId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'start-backend' })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const pid = data.result?.pid || 'unknown';
            setOutput(prev => prev + '✅ Backend started (PID: ' + pid + ')\n');

            // Calculate port based on storyId
            const port = 5001 + (parseInt(storyId?.slice(-4), 16) || 0) % 100;
            setBackendUrl(`http://localhost:${port}`);

            // Poll for backend status
            setTimeout(checkBackendHealth, 3000);
            setStatus('backend-running');
        } catch (error) {
            setOutput(prev => prev + '❌ ' + error.message + '\n');
            setStatus('error');
        }
    };

    const startFrontend = async () => {
        setStatus('building-frontend');
        setOutput(prev => prev + 'Building React app...\n');

        try {
            const response = await fetch(`http://localhost:3333/compile/${storyId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'start-frontend' })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setOutput(prev => prev + '✅ ' + (data.result?.message || 'Build successful') + '\n');
            setFrontendUrl(`/output/${storyId}/frontend/build/index.html`);
            setStatus('frontend-built');
        } catch (error) {
            setOutput(prev => prev + '❌ ' + error.message + '\n');
            setStatus('error');
        }
    };

    const stopAll = async () => {
        setStatus('stopping');
        setOutput(prev => prev + 'Stopping all processes...\n');

        try {
            const response = await fetch(`http://localhost:3333/compile/${storyId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'stop' })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            setOutput(prev => prev + '✅ All processes stopped\n');
            setBackendUrl('');
            setFrontendUrl('');
            setStatus('stopped');
        } catch (error) {
            setOutput(prev => prev + '❌ ' + error.message + '\n');
            setStatus('error');
        }
    };

    const checkBackendHealth = async () => {
        if (!backendUrl) return;

        try {
            const response = await fetch(`${backendUrl}/health`);
            if (response.ok) {
                const data = await response.json();
                setOutput(prev => prev + '✅ Backend health check passed: ' + JSON.stringify(data) + '\n');
            } else {
                setOutput(prev => prev + '⚠️ Backend health check failed with status: ' + response.status + '\n');
            }
        } catch (error) {
            setOutput(prev => prev + '⚠️ Backend health check failed: ' + error.message + '\n');
        }
    };

    const checkProcesses = async () => {
        if (!storyId) return;

        try {
            const response = await fetch(`http://localhost:3333/processes/${storyId}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setProcesses(data.processes || {});
        } catch (error) {
            console.error('Error checking processes:', error);
        }
    };

    useEffect(() => {
        if (!storyId) return;

        const interval = setInterval(checkProcesses, 5000);
        return () => clearInterval(interval);
    }, [storyId]);

    const getStatusColor = () => {
        switch (status) {
            case 'idle': return '#6b7280';
            case 'compiling': return '#f59e0b';
            case 'compiled': return '#10b981';
            case 'backend-running': return '#3b82f6';
            case 'frontend-built': return '#8b5cf6';
            case 'error': return '#ef4444';
            case 'stopping': return '#f59e0b';
            case 'stopped': return '#6b7280';
            default: return '#6b7280';
        }
    };

    // Don't render if storyId is not provided
    if (!storyId) {
        return (
            <div className="project-runner">
                <div className="runner-header">
                    <h3>🚀 Project Runner</h3>
                    <div className="status-indicator">
                        <span className="status-dot" style={{ backgroundColor: '#6b7280' }}></span>
                        <span className="status-text">No Project Selected</span>
                    </div>
                </div>
                <div className="empty-state">
                    <p>Select a story and generate tasks to run the project.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="project-runner">
            <div className="runner-header">
                <h3>🚀 Project Runner - {storyTitle}</h3>
                <div className="status-indicator">
                    <span
                        className="status-dot"
                        style={{ backgroundColor: getStatusColor() }}
                    ></span>
                    <span className="status-text">
                        {status.charAt(0).toUpperCase() + status.slice(1).replace(/-/g, ' ')}
                    </span>
                </div>
            </div>

            {storyDescription && (
                <div className="story-description">
                    <p><strong>Description:</strong> {storyDescription}</p>
                </div>
            )}

            <div className="process-list">
                {processes.backend && (
                    <div className="process-item">
                        <span className="process-icon">🔧</span>
                        <span className="process-name">Backend Server</span>
                        <span className="process-pid">PID: {processes.backend.pid || 'unknown'}</span>
                        {backendUrl && (
                            <a href={backendUrl} target="_blank" rel="noopener noreferrer" className="process-link">
                                🔗 Open
                            </a>
                        )}
                    </div>
                )}

                {processes.frontend && (
                    <div className="process-item">
                        <span className="process-icon">⚛️</span>
                        <span className="process-name">Frontend Build</span>
                        <span className="process-pid">PID: {processes.frontend.pid || 'unknown'}</span>
                        {frontendUrl && (
                            <a href={frontendUrl} target="_blank" rel="noopener noreferrer" className="process-link">
                                🔗 Open
                            </a>
                        )}
                    </div>
                )}

                {Object.keys(processes).length === 0 && (
                    <div className="no-processes">
                        <p>No processes running. Start a backend or frontend build.</p>
                    </div>
                )}
            </div>

            <div className="runner-controls">
                <button
                    className={`runner-btn ${status === 'idle' ? 'primary' : ''}`}
                    onClick={compileProject}
                    disabled={status === 'compiling'}
                >
                    {status === 'compiling' ? '🔄 Compiling...' : '⚙️ Compile Project'}
                </button>

                <button
                    className={`runner-btn ${status === 'compiled' ? 'primary' : ''}`}
                    onClick={startBackend}
                    disabled={!['compiled', 'frontend-built'].includes(status)}
                >
                    🔧 Start Backend
                </button>

                <button
                    className={`runner-btn ${status === 'backend-running' ? 'primary' : ''}`}
                    onClick={startFrontend}
                    disabled={status !== 'backend-running'}
                >
                    ⚛️ Build Frontend
                </button>

                <button
                    className="runner-btn danger"
                    onClick={stopAll}
                    disabled={status === 'idle' || status === 'stopped'}
                >
                    ⏹️ Stop All
                </button>
            </div>

            <div className="output-container">
                <div className="output-header">
                    <h4>Console Output</h4>
                    <button
                        className="clear-btn"
                        onClick={() => setOutput('')}
                    >
                        Clear
                    </button>
                </div>
                <div className="output-content">
                    <pre>{output || 'No output yet. Click a button to start...'}</pre>
                </div>
            </div>

            <div className="preview-section">
                <h4>🔍 Live Preview</h4>
                <div className="preview-container">
                    {backendUrl && (
                        <div className="preview-card">
                            <h5>Backend API</h5>
                            <p><strong>URL:</strong> <a href={backendUrl} target="_blank" rel="noopener noreferrer">{backendUrl}</a></p>
                            <button
                                className="test-btn"
                                onClick={async () => {
                                    try {
                                        const response = await fetch(`${backendUrl}/health`);
                                        const data = await response.json();
                                        setOutput(prev => prev + '✅ Health check: ' + JSON.stringify(data) + '\n');
                                    } catch (error) {
                                        setOutput(prev => prev + '❌ Health check failed: ' + error.message + '\n');
                                    }
                                }}
                            >
                                Test Connection
                            </button>
                        </div>
                    )}

                    {frontendUrl && (
                        <div className="preview-card">
                            <h5>Frontend App</h5>
                            <p><strong>Built at:</strong> <a href={frontendUrl} target="_blank" rel="noopener noreferrer">{frontendUrl}</a></p>
                            <button
                                className="test-btn"
                                onClick={() => {
                                    window.open(frontendUrl, '_blank');
                                }}
                            >
                                Open App
                            </button>
                        </div>
                    )}

                    {!backendUrl && !frontendUrl && (
                        <div className="no-preview">
                            <p>No preview available. Compile and run the project to see live previews.</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="runner-info">
                <h4>📋 Project Information</h4>
                <div className="info-grid">
                    <div className="info-item">
                        <span className="info-label">Story ID:</span>
                        <span className="info-value">{storyId}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Project Title:</span>
                        <span className="info-value">{storyTitle}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Project Path:</span>
                        <span className="info-value">{projectPath || 'output/' + storyId}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Backend Port:</span>
                        <span className="info-value">{5001 + (parseInt(storyId?.slice(-4), 16) || 0) % 100}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Processes Running:</span>
                        <span className="info-value">
                            {Object.keys(processes).length} / 2
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectRunner;