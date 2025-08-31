const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
const path = require('path');

const app = express();

// Enable CORS for all routes
app.use(cors({
    origin: '*',  // Allow all origins for testing
    methods: ['GET', 'POST'],
    credentials: true
}));

app.use(bodyParser.json());

// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

// Serve index.html for the root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Test endpoint to check Ollama connection
app.get('/test', async (req, res) => {
    try {
        const response = await axios.post('http://localhost:11434/api/generate', {
            model: 'llama3:latest',
            prompt: 'hi'
        });
        res.json({ 
            status: 'success',
            message: 'Ollama is working!',
            response: response.data
        });
    } catch (error) {
        res.json({
            status: 'error',
            message: 'Failed to connect to Ollama',
            error: error.message,
            details: error.response ? error.response.data : 'No response data'
        });
    }
});

// Ollama API integration
app.post('/api/generate', async (req, res) => {
    const { prompt } = req.body;
    console.log('Received prompt:', prompt);
    
    if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
    }

    try {
        console.log('Sending request to Ollama...');
        const response = await axios.post('http://localhost:11434/api/generate', {
            model: 'llama3:latest',
            prompt: prompt
        });

        console.log('Ollama response:', response.data);
        res.json({ text: response.data.response });
    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
            console.error('Response status:', error.response.status);
        }
        res.status(500).json({ 
            error: 'Failed to generate text',
            details: error.message
        });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Test Ollama connection at: http://localhost:5000/test');
});