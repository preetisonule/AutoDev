/*************************************************
 * LOAD ENV FIRST (IMPORTANT)
 *************************************************/
require('dotenv').config();
// Add these imports at the top of server.js
const { exec, spawn } = require('child_process');
const os = require('os');

// Update the runAgentStub function to generate better code
async function runAgentStub(task) {
    console.log(`Running agent stub for: ${task.type}`);

    const storyTitle = task.storyId ? STORIES[task.storyId]?.title : "Feature";

    const samples = {
        frontend: `// React component for: ${storyTitle}
import React, { useState, useEffect } from 'react';
import './${storyTitle.replace(/\s+/g, '')}.css';

const ${storyTitle.replace(/\s+/g, '')} = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/${storyTitle.toLowerCase().replace(/\s+/g, '-')}')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching data:', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="${storyTitle.toLowerCase().replace(/\s+/g, '-')}-container">
      <h1>${storyTitle}</h1>
      {loading ? (
        <p>Loading...</p>
      ) : data ? (
        <div className="data-display">
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      ) : (
        <p>No data available</p>
      )}
    </div>
  );
};

export default ${storyTitle.replace(/\s+/g, '')};`,

        backend: `// Express API for: ${storyTitle}
const express = require('express');
const router = express.Router();
const cors = require('cors');

router.use(cors());

// GET endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'API is working!',
    feature: '${storyTitle}',
    timestamp: new Date().toISOString(),
    data: {
      id: 1,
      name: 'Sample Data',
      description: 'This is sample data from the ${storyTitle} API',
      status: 'active'
    }
  });
});

// POST endpoint
router.post('/', (req, res) => {
  const { data } = req.body;
  res.json({
    message: 'Data received',
    receivedData: data,
    processed: true
  });
});

module.exports = router;`,

        database: `// MongoDB Schema for: ${storyTitle}
const mongoose = require('mongoose');

const ${storyTitle.replace(/\s+/g, '')}Schema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
${storyTitle.replace(/\s+/g, '')}Schema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('${storyTitle.replace(/\s+/g, '')}', ${storyTitle.replace(/\s+/g, '')}Schema);`,

        tests: `// Tests for: ${storyTitle}
const { expect } = require('chai');
const request = require('supertest');
const app = require('../server'); // Adjust path as needed

describe('${storyTitle} API Tests', () => {
  describe('GET /api/${storyTitle.toLowerCase().replace(/\s+/g, '-')}', () => {
    it('should return 200 OK', (done) => {
      request(app)
        .get('/api/${storyTitle.toLowerCase().replace(/\s+/g, '-')}')
        .expect(200)
        .end((err, res) => {
          if (err) return done(err);
          expect(res.body).to.have.property('message');
          expect(res.body.message).to.equal('API is working!');
          done();
        });
    });

    it('should return feature name', (done) => {
      request(app)
        .get('/api/${storyTitle.toLowerCase().replace(/\s+/g, '-')}')
        .expect(200)
        .end((err, res) => {
          if (err) return done(err);
          expect(res.body).to.have.property('feature');
          expect(res.body.feature).to.equal('${storyTitle}');
          done();
        });
    });
  });
});`
    };

    // Pass storyId to the task
    return {
        type: task.type,
        output: samples[task.type] || `// No template for ${task.type}`,
        storyId: task.storyId
    };
}

/*************************************************
 * IMPORTS
 *************************************************/
let openai = null;
try {
    const OpenAI = require("openai");
    if (process.env.OPENAI_API_KEY) {
        openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    } else {
        console.warn('OPENAI_API_KEY not set — running in stub mode.');
    }
} catch (err) {
    console.warn('OpenAI client not available, continuing in stub mode:', err && err.message);
}

const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { parse } = require('csv-parse/sync');
const bodyParser = require('body-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

/*************************************************
 * APP SETUP - CORS MUST COME FIRST!
 *************************************************/
const app = express();

// 1. CORS MIDDLEWARE - PUT THIS FIRST!
app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true
}));

// In server.js
const allowedOrigins = [
    'http://localhost:3000',
    'https://your-vercel-app.vercel.app' // Your Vercel URL
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    credentials: true
}));

// 2. REMOVE THIS LINE - it's causing the error:
// app.options('*', cors()); // DELETE OR COMMENT THIS LINE

// 3. Other middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 4. Log all requests
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
    console.log('Origin:', req.headers.origin);
    next();
});

// Add this after your other middleware but before routes
app.use('/output', express.static(path.join(__dirname, 'output')));

// Add a catch-all route for serving frontend builds (use regex to avoid path-to-regexp issues)
app.get(/^\/output\/([^\/]+)\/frontend\/build\/(.*)$/, (req, res) => {
    const storyId = req.params[0];
    const rest = req.params[1] || '';
    const filePath = path.join(__dirname, 'output', storyId, 'frontend', 'build', rest);

    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        res.status(404).send('File not found');
    }
});

const upload = multer({ dest: 'uploads/' });

/*************************************************
 * IN-MEMORY STORE
 *************************************************/
const STORIES = {};        // id → story
const TASKS = {};          // storyId → [task1, task2]
const AGENT_RESULTS = {};  // storyId → { frontend: "", backend: "" }

/*************************************************
 * PARSE CSV
 *************************************************/
function parseCSVFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const records = parse(content, {
        columns: true,
        skip_empty_lines: true
    });
    return records;
}


/*************************************************
 * COMPILE AND RUN PROJECT
 *************************************************/
app.post('/compile/:storyId', async (req, res) => {
    const { storyId } = req.params;
    const { action } = req.body; // 'compile', 'start-backend', 'start-frontend', 'stop'

    console.log(`Compile action: ${action} for story: ${storyId}`);

    // Add CORS headers
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    try {
        const projectPath = path.join(__dirname, 'output', storyId);

        if (!fs.existsSync(projectPath)) {
            return res.status(404).json({ error: 'Project not found' });
        }

        let result;

        switch (action) {
            case 'compile':
                result = await compileProject(projectPath);
                break;

            case 'start-backend':
                result = await startBackend(projectPath, storyId);
                break;

            case 'start-frontend':
                result = await startFrontend(projectPath, storyId);
                break;

            case 'stop':
                result = await stopProject(storyId);
                break;

            default:
                return res.status(400).json({ error: 'Invalid action' });
        }

        res.json({
            success: true,
            action: action,
            result: result
        });

    } catch (error) {
        console.error('Compile error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/*************************************************
 * COMPILE PROJECT
 *************************************************/
async function compileProject(projectPath) {
    return new Promise((resolve, reject) => {
        try {
            console.log('Compiling project at:', projectPath);

            // Create proper project structure
            const frontendPath = path.join(projectPath, 'frontend');
            const backendPath = path.join(projectPath, 'backend');

            // Create backend structure
            if (!fs.existsSync(backendPath)) {
                fs.mkdirSync(backendPath, { recursive: true });
            }

            // Create package.json for backend
            const backendPackage = {
                name: "backend",
                version: "1.0.0",
                main: "server.js",
                scripts: {
                    "start": "node server.js",
                    "dev": "nodemon server.js"
                },
                dependencies: {
                    "express": "^4.18.2",
                    "cors": "^2.8.5",
                    "mongoose": "^7.0.0",
                    "dotenv": "^16.0.3"
                },
                devDependencies: {
                    "nodemon": "^3.0.1"
                }
            };

            fs.writeFileSync(
                path.join(backendPath, 'package.json'),
                JSON.stringify(backendPackage, null, 2)
            );

            // Create server.js for backend
            const backendCode = `const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Import generated routes
const generatedRoutes = require('./routes');
app.use('/api', generatedRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(\`🚀 Backend server running on port \${PORT}\`);
});`;

            fs.writeFileSync(
                path.join(backendPath, 'server.js'),
                backendCode
            );

            // Create routes index.js
            const routesPath = path.join(backendPath, 'routes');
            if (!fs.existsSync(routesPath)) {
                fs.mkdirSync(routesPath, { recursive: true });
            }

            const routesIndex = `const express = require('express');
const router = express.Router();

// Import all generated APIs
// const userRoutes = require('./userRoutes');
// router.use('/users', userRoutes);

// Default route
router.get('/', (req, res) => {
  res.json({ message: 'Welcome to the generated API!' });
});

module.exports = router;`;

            fs.writeFileSync(
                path.join(routesPath, 'index.js'),
                routesIndex
            );

            // Create frontend structure
            if (!fs.existsSync(frontendPath)) {
                fs.mkdirSync(frontendPath, { recursive: true });
            }

            // Create package.json for frontend
            const frontendPackage = {
                name: "frontend",
                version: "1.0.0",
                private: true,
                dependencies: {
                    "react": "^18.2.0",
                    "react-dom": "^18.2.0",
                    "react-scripts": "5.0.1"
                },
                scripts: {
                    "start": "react-scripts start",
                    "build": "react-scripts build",
                    "test": "react-scripts test",
                    "eject": "react-scripts eject"
                },
                "proxy": "http://localhost:5000",
                "browserslist": {
                    "production": [
                        ">0.2%",
                        "not dead",
                        "not op_mini all"
                    ],
                    "development": [
                        "last 1 chrome version",
                        "last 1 firefox version",
                        "last 1 safari version"
                    ]
                }
            };

            fs.writeFileSync(
                path.join(frontendPath, 'package.json'),
                JSON.stringify(frontendPackage, null, 2)
            );

            // Create public/index.html
            const publicPath = path.join(frontendPath, 'public');
            if (!fs.existsSync(publicPath)) {
                fs.mkdirSync(publicPath, { recursive: true });
            }

            const indexHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta
      name="description"
      content="Generated MERN Stack Application"
    />
    <title>Generated MERN App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>`;

            fs.writeFileSync(
                path.join(publicPath, 'index.html'),
                indexHtml
            );

            // Create src/index.js
            const srcPath = path.join(frontendPath, 'src');
            if (!fs.existsSync(srcPath)) {
                fs.mkdirSync(srcPath, { recursive: true });
            }

            const srcIndex = `import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`;

            fs.writeFileSync(
                path.join(srcPath, 'index.js'),
                srcIndex
            );

            resolve({
                message: 'Project compiled successfully',
                backendPath: backendPath,
                frontendPath: frontendPath
            });
        } catch (error) {
            reject(error);
        }
    });
}

/*************************************************
 * PROCESS MANAGEMENT
 *************************************************/
const runningProcesses = {};

async function startBackend(projectPath, storyId) {
    return new Promise((resolve, reject) => {
        const backendPath = path.join(projectPath, 'backend');

        // First install dependencies
        exec('npm install', { cwd: backendPath }, (installError) => {
            if (installError) {
                console.warn('Dependency installation had issues:', installError.message);
            }

            // Start backend server
            const backendProcess = spawn('node', ['server.js'], {
                cwd: backendPath,
                env: { ...process.env, PORT: 5001 + parseInt(storyId.slice(-4), 16) % 100 }
            });

            runningProcesses[`${storyId}-backend`] = backendProcess;

            let output = '';
            let errorOutput = '';

            backendProcess.stdout.on('data', (data) => {
                output += data.toString();
                console.log(`Backend ${storyId}: ${data}`);
            });

            backendProcess.stderr.on('data', (data) => {
                errorOutput += data.toString();
                console.error(`Backend ${storyId} error: ${data}`);
            });

            backendProcess.on('close', (code) => {
                console.log(`Backend ${storyId} exited with code ${code}`);
                delete runningProcesses[`${storyId}-backend`];
            });

            // Wait a bit for server to start
            setTimeout(() => {
                resolve({
                    pid: backendProcess.pid,
                    message: 'Backend server started',
                    output: output,
                    error: errorOutput
                });
            }, 2000);
        });
    });
}

async function startFrontend(projectPath, storyId) {
    return new Promise((resolve, reject) => {
        const frontendPath = path.join(projectPath, 'frontend');

        // First install dependencies
        exec('npm install', { cwd: frontendPath }, (installError) => {
            if (installError) {
                console.warn('Dependency installation had issues:', installError.message);
            }

            // Build React app
            exec('npm run build', { cwd: frontendPath }, (buildError, stdout) => {
                if (buildError) {
                    return reject(new Error(`Build failed: ${buildError.message}`));
                }

                resolve({
                    message: 'Frontend built successfully',
                    output: stdout
                });
            });
        });
    });
}

async function stopProject(storyId) {
    const backendKey = `${storyId}-backend`;
    const frontendKey = `${storyId}-frontend`;

    if (runningProcesses[backendKey]) {
        runningProcesses[backendKey].kill();
        delete runningProcesses[backendKey];
    }

    if (runningProcesses[frontendKey]) {
        runningProcesses[frontendKey].kill();
        delete runningProcesses[frontendKey];
    }

    return { message: 'All processes stopped' };
}

/*************************************************
 * GET RUNNING PROCESSES
 *************************************************/
app.get('/processes/:storyId', (req, res) => {
    const { storyId } = req.params;

    const processes = {};
    if (runningProcesses[`${storyId}-backend`]) {
        processes.backend = { pid: runningProcesses[`${storyId}-backend`].pid };
    }
    if (runningProcesses[`${storyId}-frontend`]) {
        processes.frontend = { pid: runningProcesses[`${storyId}-frontend`].pid };
    }

    res.json({ processes });
});
/*************************************************
 * UPLOAD STORIES (CSV or JSON)
 *************************************************/
app.post('/upload', upload.single('file'), async (req, res) => {
    console.log('=== UPLOAD REQUEST ===');
    console.log('File:', req.file);

    // Add CORS headers manually for this route too
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    if (!req.file) {
        console.error('No file uploaded');
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    let stories = [];

    try {
        if (ext === '.csv') {
            console.log('Parsing CSV file');
            stories = parseCSVFile(req.file.path);
        } else if (ext === '.json') {
            console.log('Parsing JSON file');
            const content = fs.readFileSync(req.file.path, 'utf8');
            stories = JSON.parse(content);
            if (!Array.isArray(stories)) stories = [stories];
        } else {
            console.error('Unsupported file type:', ext);
            // Clean up file
            fs.unlinkSync(req.file.path);
            return res.status(3000).json({ error: 'Unsupported file type. Use CSV or JSON.' });
        }

        console.log('Parsed stories:', stories.length);

        const stored = stories.map((s) => {
            const id = uuidv4();
            const normalized = {
                id,
                title: s.Title || s.title || s.Feature || s.feature || s.ID || `story-${id}`,
                description: s.Description || s.description || s.Desc || '',
                acceptance: s.AcceptanceCriteria || s.acceptance || s.Acceptance || ''
            };
            STORIES[id] = normalized;
            return normalized;
        });

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        // Create tasks for each story
        stored.forEach((story) => createTasksForStory(story));

        console.log('Successfully stored:', stored.length, 'stories');

        return res.json({
            success: true,
            message: 'File parsed successfully',
            stories: stored,
            count: stored.length
        });

    } catch (err) {
        console.error('Upload processing error:', err);

        // Clean up uploaded file if it exists
        if (req.file && req.file.path && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        return res.status(500).json({
            success: false,
            error: 'Failed to parse file',
            details: err.message
        });
    }
});

/*************************************************
 * CREATE TASKS FOR A STORY
 *************************************************/
function createTasksForStory(story) {
    console.log(`Creating tasks for story: ${story.title}`);

    const tasks = [
        {
            id: uuidv4(),
            storyId: story.id,
            type: 'frontend',
            prompt: `Create a simple React component for: ${story.title} -> ${story.description}`
        },
        {
            id: uuidv4(),
            storyId: story.id,
            type: 'backend',
            prompt: `Create backend API for: ${story.title} -> ${story.description}`
        },
        {
            id: uuidv4(),
            storyId: story.id,
            type: 'database',
            prompt: `Design DB schema for: ${story.title}`
        },
        {
            id: uuidv4(),
            storyId: story.id,
            type: 'tests',
            prompt: `Generate tests for: ${story.title}`
        }
    ];

    TASKS[story.id] = tasks;
    AGENT_RESULTS[story.id] = {};
    console.log(`Created ${tasks.length} tasks for ${story.title}`);
}

/*************************************************
 * GET ALL STORIES
 *************************************************/
app.get('/stories', (req, res) => {
    console.log('GET /stories called');

    // Add CORS headers manually
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    const arr = Object.values(STORIES);
    console.log('Returning', arr.length, 'stories');
    res.json({
        success: true,
        stories: arr,
        tasks: TASKS
    });
});

/*************************************************
 * DISPATCH TASKS TO AGENTS
 *************************************************/
app.post('/dispatch/:storyId', async (req, res) => {
    const { storyId } = req.params;
    console.log(`Dispatching tasks for story: ${storyId}`);

    // Add CORS headers
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    const tasks = TASKS[storyId];
    if (!tasks) {
        console.error('No tasks found for story:', storyId);
        return res.status(404).json({ error: 'No tasks found for story' });
    }

    try {
        // For now, use stub responses (replace with real OpenAI later)
        const results = await Promise.all(tasks.map(runAgentStub));
        results.forEach(r => {
            AGENT_RESULTS[storyId][r.type] = r.output;
        });

        console.log('Tasks dispatched successfully for story:', storyId);

        return res.json({
            success: true,
            message: "Tasks dispatched successfully",
            storyId: storyId,
            results: AGENT_RESULTS[storyId]
        });

    } catch (err) {
        console.error('Dispatch failed:', err);
        return res.status(500).json({
            success: false,
            error: 'Dispatch failed',
            details: err.message
        });
    }
});

/*************************************************
 * AGENT STUB (TEMPORARY - NO OPENAI)
 *************************************************/
async function runAgentStub(task) {
    console.log(`Running agent stub for: ${task.type}`);

    // Sample responses without OpenAI for testing
    const samples = {
        frontend: `// React component for ${task.prompt.split('->')[1] || task.prompt}
import React from 'react';

const GeneratedComponent = () => {
  return (
    <div className="container">
      <h1>Generated Component</h1>
      <p>This is a sample React component</p>
    </div>
  );
};

export default GeneratedComponent;`,

        backend: `// Express API for ${task.prompt.split('->')[1] || task.prompt}
const express = require('express');
const router = express.Router();

router.get('/api/data', (req, res) => {
  res.json({ message: 'API is working!' });
});

module.exports = router;`,

        database: `// Database schema for ${task.prompt}
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);`,

        tests: `// Tests for ${task.prompt}
const { expect } = require('chai');

describe('Generated Tests', () => {
  it('should pass basic test', () => {
    expect(true).to.be.true;
  });
});`
    };

    return {
        type: task.type,
        output: samples[task.type] || `// No template for ${task.type}`
    };
}

/*************************************************
 * GET RESULTS
 *************************************************/
app.get('/results/:storyId', (req, res) => {
    const { storyId } = req.params;
    console.log('Getting results for story:', storyId);

    // Add CORS headers
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    if (!STORIES[storyId]) {
        return res.status(404).json({ error: 'Story not found' });
    }

    return res.json({
        success: true,
        story: STORIES[storyId],
        tasks: TASKS[storyId],
        agentResults: AGENT_RESULTS[storyId]
    });
});

/*************************************************
 * COMPILE AND RUN PROJECT - ADD THIS SECTION
 *************************************************/
app.post('/compile/:storyId', async (req, res) => {
    const { storyId } = req.params;
    const { action } = req.body;

    console.log(`Compile request: ${action} for story: ${storyId}`);

    // Add CORS headers
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    try {
        // For now, just return a success message
        // We'll implement the actual compilation later
        const result = {
            message: `Action '${action}' received for story ${storyId}`,
            success: true,
            timestamp: new Date().toISOString()
        };

        res.json(result);

    } catch (error) {
        console.error('Compile error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/*************************************************
 * GET PROCESSES - ADD THIS TOO
 *************************************************/
app.get('/processes/:storyId', (req, res) => {
    const { storyId } = req.params;

    console.log(`Get processes for story: ${storyId}`);

    // Add CORS headers
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    // Return empty processes for now
    res.json({
        processes: {},
        storyId: storyId,
        timestamp: new Date().toISOString()
    });
});

/*************************************************
 * HEALTH CHECK
 *************************************************/
app.get('/health', (req, res) => {
    // Add CORS headers
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Credentials', 'true');

    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        storiesCount: Object.keys(STORIES).length
    });
});

/*************************************************
 * START SERVER
 *************************************************/
const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📁 Upload endpoint: POST http://localhost:${PORT}/upload`);
    console.log(`📋 Stories endpoint: GET http://localhost:${PORT}/stories`);
    console.log(`🔧 Health check: GET http://localhost:${PORT}/health`);
    console.log(`✅ CORS enabled for: http://localhost:3000`);
});