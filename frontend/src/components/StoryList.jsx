import React from 'react';

const StoryList = ({ stories, onSelectStory, selectedStory }) => {
    return (
        <div className="story-list">
            <div className="story-list-header">
                <h3>User Stories ({stories.length})</h3>
                <button onClick={() => window.location.reload()} className="refresh-btn">
                    ↻ Refresh
                </button>
            </div>

            <div className="stories-container">
                {stories.length === 0 ? (
                    <div className="empty-stories">
                        <p>No stories uploaded yet.</p>
                        <p>Upload a CSV or JSON file to get started.</p>
                    </div>
                ) : (
                    stories.map(story => (
                        <div
                            key={story.id}
                            className={`story-card ${selectedStory?.id === story.id ? 'selected' : ''}`}
                            onClick={() => onSelectStory(story)}
                        >
                            <div className="story-card-header">
                                <span className="story-id">#{story.id.slice(0, 8)}</span>
                                <span className="story-status">Pending</span>
                            </div>
                            <h4 className="story-title">{story.title}</h4>
                            <p className="story-desc">{story.description}</p>
                            {story.acceptance && (
                                <div className="acceptance-criteria">
                                    <strong>Acceptance:</strong> {story.acceptance}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default StoryList;