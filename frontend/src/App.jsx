import React, { useState, useEffect } from 'react';
import './App.css';
import StoryList from './components/StoryList';
import UploadForm from './components/UploadForm';
import TaskViewer from './components/TaskViewer';
import CodeEditor from './components/CodeEditor';
import Header from './components/Header';
import { fetchStories, uploadFile, dispatchTasks, fetchResults } from './services/api';

function App() {
    const [stories, setStories] = useState([]);
    const [selectedStory, setSelectedStory] = useState(null);
    const [tasks, setTasks] = useState({});
    const [results, setResults] = useState({});
    const [activeTab, setActiveTab] = useState('stories');
    const [loading, setLoading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);

    useEffect(() => {
        loadStories();
    }, []);

    const loadStories = async () => {
        try {
            console.log('Loading stories...');
            const data = await fetchStories();
            console.log('Stories loaded:', data.stories);
            setStories(data.stories || []);
            setTasks(data.tasks || {});
        } catch (error) {
            console.error('Error loading stories:', error);
            alert('Failed to load stories: ' + error.message);
        }
    };

    const handleFileUpload = async (file) => {
        setLoading(true);
        setUploadSuccess(false);
        try {
            console.log('Uploading file:', file.name);
            const result = await uploadFile(file);
            console.log('Upload result:', result);

            if (result.success) {
                setUploadSuccess(true);
                // Reload stories to show the new ones
                await loadStories();
                // Switch to stories tab
                setActiveTab('stories');
                alert(`Successfully uploaded ${result.count} stories!`);
            } else {
                alert('Upload failed: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('Upload failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDispatch = async (storyId) => {
        setLoading(true);
        try {
            const response = await dispatchTasks(storyId);
            alert(response.message || 'Tasks dispatched successfully!');

            // Load results for this story
            const resultData = await fetchResults(storyId);
            setResults(prev => ({ ...prev, [storyId]: resultData }));

            // Also reload stories to get updated tasks
            await loadStories();
        } catch (error) {
            alert('Dispatch failed: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectStory = async (story) => {
        console.log('Selected story:', story);
        setSelectedStory(story);
        setActiveTab('tasks');

        // Load results if available
        try {
            const resultData = await fetchResults(story.id);
            setResults(prev => ({ ...prev, [story.id]: resultData }));
        } catch (error) {
            console.log('No results yet for this story:', error.message);
        }
    };

    return (
        <div className="App">
            <Header />

            {loading && (
                <div className="loading-overlay">
                    <div className="spinner"></div>
                    <p>Processing...</p>
                </div>
            )}

            <div className="container">
                <div className="sidebar">
                    <div className="sidebar-tabs">
                        <button
                            className={activeTab === 'stories' ? 'active' : ''}
                            onClick={() => setActiveTab('stories')}
                        >
                            📋 Stories ({stories.length})
                        </button>
                        <button
                            className={activeTab === 'upload' ? 'active' : ''}
                            onClick={() => setActiveTab('upload')}
                        >
                            📤 Upload
                        </button>
                        <button
                            className={activeTab === 'editor' ? 'active' : ''}
                            onClick={() => {
                                if (selectedStory && results[selectedStory.id]) {
                                    setActiveTab('editor');
                                } else {
                                    alert('Please generate tasks first!');
                                }
                            }}
                        >
                            💻 Editor
                        </button>
                    </div>

                    {activeTab === 'stories' && (
                        <StoryList
                            stories={stories}
                            onSelectStory={handleSelectStory}
                            selectedStory={selectedStory}
                        />
                    )}

                    {activeTab === 'upload' && (
                        <UploadForm
                            onUpload={handleFileUpload}
                            success={uploadSuccess}
                        />
                    )}
                </div>

                <div className="main-content">
                    {activeTab === 'tasks' && selectedStory && (
                        <TaskViewer
                            story={selectedStory}
                            tasks={tasks[selectedStory.id] || []}
                            onDispatch={() => handleDispatch(selectedStory.id)}
                            results={results[selectedStory.id]}
                        />
                    )}

                    {activeTab === 'editor' && selectedStory && results[selectedStory.id] && (
                        <CodeEditor
                            story={selectedStory}
                            results={results[selectedStory.id]}
                        />
                    )}

                    {!selectedStory && activeTab !== 'upload' && (
                        <div className="empty-state">
                            <h3>No Story Selected</h3>
                            <p>Select a story from the sidebar or upload a new one to get started.</p>
                            {stories.length > 0 && (
                                <button
                                    className="select-first-btn"
                                    onClick={() => handleSelectStory(stories[0])}
                                >
                                    Select First Story
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default App;