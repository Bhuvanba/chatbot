// Anthropic Claude Integration Example
async getAIResponse(userMessage) {
    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': 'YOUR_ANTHROPIC_API_KEY', // Replace with your API key
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-sonnet-20240229', // or claude-3-opus-20240229 for best quality
                max_tokens: 500,
                messages: [
                    {
                        role: 'user',
                        content: userMessage
                    }
                ],
                system: 'You are a helpful AI assistant. Be concise and friendly.'
            })
        });

        if (!response.ok) {
            throw new Error(`Anthropic API error: ${response.status}`);
        }

        const data = await response.json();
        return data.content[0].text;

    } catch (error) {
        console.error('Claude Integration Error:', error);
        throw new Error('Sorry, I encountered an error. Please try again.');
    }
}

// Don't forget to:
// 1. Get your API key from https://console.anthropic.com/
// 2. Replace 'YOUR_ANTHROPIC_API_KEY' with your actual key
// 3. Keep your API key secure - never commit it to version control