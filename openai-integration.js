// OpenAI GPT Integration Example
async getAIResponse(userMessage) {
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer YOUR_OPENAI_API_KEY' // Replace with your API key
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo', // or 'gpt-4' for better responses
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful AI assistant. Be concise and friendly.'
                    },
                    {
                        role: 'user',
                        content: userMessage
                    }
                ],
                max_tokens: 500,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (error) {
        console.error('OpenAI Integration Error:', error);
        throw new Error('Sorry, I encountered an error. Please try again.');
    }
}

// Don't forget to:
// 1. Get your API key from https://platform.openai.com/api-keys
// 2. Replace 'YOUR_OPENAI_API_KEY' with your actual key
// 3. Keep your API key secure - never commit it to version control