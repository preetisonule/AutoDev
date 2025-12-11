import React, { useState, useRef } from 'react';

const UploadForm = ({ onUpload, success }) => {
    const [file, setFile] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            const validTypes = ['text/csv', 'application/json'];
            const validExtensions = ['.csv', '.json'];
            const fileExtension = selectedFile.name.toLowerCase().slice(selectedFile.name.lastIndexOf('.'));

            if (validTypes.includes(selectedFile.type) || validExtensions.includes(fileExtension)) {
                setFile(selectedFile);
            } else {
                alert('Please select a CSV or JSON file');
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragOver(false);

        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            const validTypes = ['text/csv', 'application/json'];
            const validExtensions = ['.csv', '.json'];
            const fileExtension = droppedFile.name.toLowerCase().slice(droppedFile.name.lastIndexOf('.'));

            if (validTypes.includes(droppedFile.type) || validExtensions.includes(fileExtension)) {
                setFile(droppedFile);
            } else {
                alert('Please drop a CSV or JSON file');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (file && !uploading) {
            setUploading(true);
            try {
                await onUpload(file);
                setFile(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            } catch (error) {
                console.error('Upload error:', error);
            } finally {
                setUploading(false);
            }
        }
    };

    const handleBrowseClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className="upload-form">
            <div className="upload-header">
                <h3>📤 Upload User Stories</h3>
                <p className="upload-subtitle">Upload CSV or JSON files containing user stories</p>
            </div>

            {success && (
                <div className="upload-success">
                    <div className="success-icon">✅</div>
                    <div className="success-message">
                        <strong>Upload successful!</strong>
                        <p>Switch to "Stories" tab to view and work with your uploaded stories.</p>
                    </div>
                </div>
            )}

            <div className="upload-card">
                <div
                    className={`upload-area ${dragOver ? 'drag-over' : ''} ${file ? 'file-selected' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={handleBrowseClick}
                >
                    <div className="upload-icon">
                        {file ? '📁' : '📤'}
                    </div>

                    {file ? (
                        <div className="file-selected-info">
                            <div className="file-name">
                                <strong>Selected File:</strong> {file.name}
                            </div>
                            <div className="file-size">
                                Size: {(file.size / 1024).toFixed(2)} KB
                            </div>
                            <div className="file-type">
                                Type: {file.type || file.name.split('.').pop().toUpperCase()}
                            </div>
                        </div>
                    ) : (
                        <>
                            <p className="upload-text">Drag & drop your file here</p>
                            <p className="upload-or">or</p>
                            <button
                                type="button"
                                className="browse-button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleBrowseClick();
                                }}
                            >
                                Browse Files
                            </button>
                        </>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.json"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />
                </div>

                <div className="upload-info">
                    <div className="info-item">
                        <span className="info-icon">📋</span>
                        <span>Supports CSV and JSON files</span>
                    </div>
                    <div className="info-item">
                        <span className="info-icon">⚡</span>
                        <span>File size limit: 10MB</span>
                    </div>
                    <div className="info-item">
                        <span className="info-icon">✅</span>
                        <span>Required fields: Title, Description</span>
                    </div>
                </div>

                <button
                    className={`upload-button ${!file ? 'disabled' : ''}`}
                    onClick={handleSubmit}
                    disabled={!file || uploading}
                >
                    {uploading ? (
                        <>
                            <span className="spinner-small"></span>
                            Uploading...
                        </>
                    ) : file ? (
                        `Upload "${file.name}"`
                    ) : (
                        'Select a file first'
                    )}
                </button>

                {file && (
                    <button
                        className="clear-button"
                        onClick={() => {
                            setFile(null);
                            if (fileInputRef.current) {
                                fileInputRef.current.value = '';
                            }
                        }}
                    >
                        Clear Selection
                    </button>
                )}
            </div>

            <div className="format-examples">
                <h4>📝 Expected Formats:</h4>

                <div className="format-section">
                    <h5>JSON Format:</h5>
                    <pre className="code-block">
                        {`[
  {
    "Title": "User Login",
    "Description": "Create login page",
    "AcceptanceCriteria": "User can login"
  },
  {
    "Title": "Dashboard",
    "Description": "User dashboard",
    "AcceptanceCriteria": "Shows user data"
  }
]`}</pre>
                </div>

                <div className="format-section">
                    <h5>CSV Format:</h5>
                    <pre className="code-block">
                        {`Title,Description,AcceptanceCriteria
User Login,Create login page,User can login
Dashboard,User dashboard,Shows user data`}</pre>
                </div>

                <div className="sample-download">
                    <p>Need a sample file?</p>
                    <button
                        className="sample-button"
                        onClick={() => {
                            const sampleData = [
                                {
                                    Title: "User Registration",
                                    Description: "Allow users to register with email and password",
                                    AcceptanceCriteria: "User receives confirmation email"
                                },
                                {
                                    Title: "Profile Page",
                                    Description: "Users can view and edit their profile",
                                    AcceptanceCriteria: "Changes are saved and reflected immediately"
                                }
                            ];

                            const blob = new Blob([JSON.stringify(sampleData, null, 2)], {
                                type: 'application/json'
                            });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = 'sample-stories.json';
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                        }}
                    >
                        Download Sample JSON
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UploadForm;