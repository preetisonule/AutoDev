import React, { useState } from 'react';
import ProjectRunner from './ProjectRunner';
const TaskViewer = ({ story, tasks, onDispatch, results }) => {
    const [activeTaskType, setActiveTaskType] = useState('frontend');

    const taskTypes = {
        frontend: { icon: '⚛️', label: 'Frontend' },
        backend: { icon: '🔧', label: 'Backend' },
        database: { icon: '🗃️', label: 'Database' },
        tests: { icon: '🧪', label: 'Tests' }
    };

    const getTaskByType = (type) => {
        return tasks.find(task => task.type === type);
    };

    return (
        <div className="task-viewer">
            <div className="task-header">
                <div>
                    <h2>{story.title}</h2>
                    <p className="story-description">{story.description}</p>
                </div>
                <button
                    className="dispatch-btn"
                    onClick={onDispatch}
                    disabled={tasks.length === 0}
                >
                    🚀 Generate Full Stack
                </button>
            </div>

            {story.acceptance && (
                <div className="acceptance-box">
                    <h4>📋 Acceptance Criteria</h4>
                    <p>{story.acceptance}</p>
                </div>
            )}

            <div className="task-tabs">
                {Object.entries(taskTypes).map(([type, info]) => {
                    const task = getTaskByType(type);
                    const hasResult = results?.agentResults?.[type];

                    return (
                        <button
                            key={type}
                            className={`task-tab ${activeTaskType === type ? 'active' : ''} ${hasResult ? 'has-result' : ''}`}
                            onClick={() => setActiveTaskType(type)}
                        >
                            <span className="task-icon">{info.icon}</span>
                            <span className="task-label">{info.label}</span>
                            {hasResult && <span className="result-indicator">✓</span>}
                        </button>
                    );
                })}
            </div>

            <div className="task-details">
                {(() => {
                    const task = getTaskByType(activeTaskType);
                    const result = results?.agentResults?.[activeTaskType];

                    return (
                        <>
                            <div className="prompt-section">
                                <h4>AI Prompt:</h4>
                                <div className="prompt-box">
                                    {task?.prompt || 'No task found'}
                                </div>
                            </div>

                            {result && (
                                <div className="result-section">
                                    <h4>Generated Code:</h4>
                                    <div className="code-preview">
                                        <pre>{result}</pre>
                                    </div>
                                    <div className="result-actions">
                                        <button className="copy-btn">📋 Copy</button>
                                        <button className="download-btn">⬇️ Download</button>
                                    </div>
                                </div>
                            )}

                            {!result && task && (
                                <div className="pending-section">
                                    <div className="pending-icon">⏳</div>
                                    <p>This task hasn't been generated yet. Click "Generate Full Stack" to create all components.</p>
                                </div>
                            )}
                        </>
                    );
                })()}
            </div>

            {results?.agentResults && (
                <>
                    <div className="project-structure">
                        <h4>📁 Generated Project Structure</h4>
                        <div className="structure-tree">
                            <pre>{`output/${story.id}/
├── frontend/
│   └── Component.jsx
├── backend/
│   └── routes/
│       └── api.js
├── database/
│   └── schema.js
├── tests/
│   └── component.test.js
└── agents_results.json`}</pre>
                        </div>
                    </div>

                    <div className="project-runner-section">
                        <ProjectRunner
                            storyId={story.id}
                            projectPath={`output/${story.id}`}
                        />
                    </div>
                </>
            )}
        </div>
    );
};


export default TaskViewer;