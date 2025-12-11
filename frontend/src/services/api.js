const API_BASE_URL = 'http://localhost:3333';

export const fetchStories = async () => {
    const response = await fetch(`${API_BASE_URL}/stories`);
    if (!response.ok) throw new Error('Failed to fetch stories');
    return response.json();
};

export const compileProject = async (storyId, action) => {
    try {
        const response = await fetch(`${API_BASE_URL}/compile/${storyId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action })
        });

        if (!response.ok) {
            throw new Error(`Compile failed: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error compiling project:', error);
        throw error;
    }
};

export const getProcesses = async (storyId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/processes/${storyId}`);
        if (!response.ok) {
            throw new Error(`Get processes failed: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Error getting processes:', error);
        throw error;
    }
};
export const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: formData,
            // Don't set Content-Type header for FormData
            // browser will set it automatically with boundary
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Upload error response:', errorText);
            throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Upload fetch error:', error);
        throw new Error(`Network error: ${error.message}`);
    }
};

export const dispatchTasks = async (storyId) => {
    const response = await fetch(`${API_BASE_URL}/dispatch/${storyId}`, {
        method: 'POST',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Dispatch failed');
    }

    return response.json();
};

export const fetchResults = async (storyId) => {
    const response = await fetch(`${API_BASE_URL}/results/${storyId}`);
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to fetch results');
    }
    return response.json();
};