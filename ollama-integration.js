
async getAIResponse(userMessage) {
    try {
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama2', // or any model you have installed
                prompt: userMessage,
                stream: false,
                options: {
                    temperature: 0.7,
                    max_tokens: 500
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama error: ${response.status}`);
        }

        const data = await response.json();
        return data.response;

    } catch (error) {
        console.error('Ollama Integration Error:', error);
        
        // Check if Ollama is running
        if (error.message.includes('fetch')) {
            throw new Error('Ollama server is not running. Please start Ollama first.');
        }
        
        throw new Error('Sorry, I encountered an error. Please try again.');
    }
}

// Prerequisites:
// 1. Install Ollama from https://ollama.ai/
// 2. Run: ollama pull llama2 (or your preferred model)
// 3. Start Ollama server: ollama serve
// 4. The server runs on http://localhost:11434 by default