import React, { useState } from 'react';
import Editor from '@monaco-editor/react';

const CodeEditor = ({ story, results }) => {
    const [activeFile, setActiveFile] = useState('frontend');
    const [code, setCode] = useState(results.agentResults?.frontend || '// No code generated yet');

    const files = {
        frontend: {
            name: 'Component.jsx',
            language: 'javascript',
            code: results.agentResults?.frontend || '// No frontend code generated'
        },
        backend: {
            name: 'api.js',
            language: 'javascript',
            code: results.agentResults?.backend || '// No backend code generated'
        },
        database: {
            name: 'schema.js',
            language: 'javascript',
            code: results.agentResults?.database || '// No database schema generated'
        },
        tests: {
            name: 'component.test.js',
            language: 'javascript',
            code: results.agentResults?.tests || '// No tests generated'
        }
    };

    const handleFileSelect = (fileType) => {
        setActiveFile(fileType);
        setCode(files[fileType].code);
    };

    const handleEditorChange = (value) => {
        setCode(value);
    };

    return (
        <div className="code-editor">
            <div className="editor-header">
                <h3>Code Editor</h3>
                <p>Edit and customize the generated code for: <strong>{story.title}</strong></p>
            </div>

            <div className="editor-container">
                <div className="file-explorer">
                    <h4>Files</h4>
                    {Object.entries(files).map(([type, file]) => (
                        <div
                            key={type}
                            className={`file-item ${activeFile === type ? 'active' : ''}`}
                            onClick={() => handleFileSelect(type)}
                        >
                            <span className="file-icon">📄</span>
                            <span className="file-name">{file.name}</span>
                        </div>
                    ))}
                </div>

                <div className="editor-area">
                    <div className="editor-toolbar">
                        <span className="file-info">
                            {files[activeFile].name}
                        </span>
                        <div className="editor-actions">
                            <button className="editor-btn" onClick={() => navigator.clipboard.writeText(code)}>
                                📋 Copy
                            </button>
                            <button className="editor-btn" onClick={() => {
                                const blob = new Blob([code], { type: 'text/javascript' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = files[activeFile].name;
                                a.click();
                            }}>
                                ⬇️ Download
                            </button>
                            <button className="editor-btn run-btn">
                                ▶️ Run
                            </button>
                        </div>
                    </div>

                    <div className="monaco-editor-wrapper">
                        <Editor
                            height="500px"
                            language={files[activeFile].language}
                            value={code}
                            theme="vs-dark"
                            onChange={handleEditorChange}
                            options={{
                                minimap: { enabled: true },
                                fontSize: 14,
                                wordWrap: 'on',
                                automaticLayout: true,
                                formatOnPaste: true,
                                formatOnType: true
                            }}
                        />
                    </div>

                    <div className="editor-console">
                        <div className="console-header">Console Output</div>
                        <div className="console-content">
                            <p>$ npm start</p>
                            <p>Server running on port 3000...</p>
                            <p>Frontend compiled successfully!</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="project-actions">
                <button className="action-btn primary">
                    📦 Build Project
                </button>
                <button className="action-btn">
                    🚀 Deploy
                </button>
                <button className="action-btn">
                    🔄 Regenerate All
                </button>
            </div>
        </div>
    );
};

export default CodeEditor;