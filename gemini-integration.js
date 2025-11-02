// Google Gemini AI Integration Example

// Helper methods for quota tracking
getRequestCount() {
    return parseInt(localStorage.getItem('gemini_request_count') || '0');
}

updateRequestCount(count) {
    localStorage.setItem('gemini_request_count', count.toString());
}

getTotalTokensUsed() {
    return parseInt(localStorage.getItem('gemini_total_tokens') || '0');
}

updateTotalTokensUsed(tokens) {
    const current = this.getTotalTokensUsed();
    localStorage.setItem('gemini_total_tokens', (current + tokens).toString());
}

async getAIResponse(userMessage, conversationHistory = []) {
    try {
        const API_KEY = 'AIzaSyAD_m0XwGWm5QF34XJMbD11F0tB2iTlmhI';
        
        // Build conversation contents from history
        let contents = [];
        
        // Add conversation history
        conversationHistory.forEach(message => {
            contents.push({
                role: message.role === 'user' ? 'user' : 'model',
                parts: [{
                    text: message.content
                }]
            });
        });
        
        // Add current user message
        contents.push({
            role: 'user',
            parts: [{
                text: userMessage
            }]
        });
        
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: contents,
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                },
                safetySettings: [
                    {
                        category: "HARM_CATEGORY_HARASSMENT",
                        threshold: "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        category: "HARM_CATEGORY_HATE_SPEECH",
                        threshold: "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                        threshold: "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                        threshold: "BLOCK_MEDIUM_AND_ABOVE"
                    }
                ]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Gemini API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }

        const data = await response.json();
        
        // Extract quota information from response headers and usage metadata
        const quotaInfo = {
            tokensUsed: data.usageMetadata?.promptTokenCount || 0,
            totalTokens: data.usageMetadata?.totalTokenCount || 0,
            candidateTokens: data.usageMetadata?.candidatesTokenCount || 0,
            // Note: Gemini doesn't provide quota limits in response, so we'll track usage
            requestCount: this.getRequestCount() + 1
        };
        
        // Store the request count and token usage
        this.updateRequestCount(quotaInfo.requestCount);
        this.updateTotalTokensUsed(quotaInfo.totalTokens);
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            return {
                response: data.candidates[0].content.parts[0].text,
                quota: quotaInfo
            };
        } else {
            throw new Error('No response generated from Gemini');
        }

    } catch (error) {
        console.error('Gemini Integration Error:', error);
        
        if (error.message.includes('API_KEY_INVALID')) {
            throw new Error('Invalid API key. Please check your Gemini API key.');
        } else if (error.message.includes('QUOTA_EXCEEDED')) {
            throw new Error('API quota exceeded. Please try again later.');
        } else {
            throw new Error('Sorry, I encountered an error. Please try again.');
        }
    }
}

// Expose functions globally for use in other scripts
if (typeof window !== 'undefined') {
    window.getAIResponse = getAIResponse;
    window.getRequestCount = getRequestCount;
    window.updateRequestCount = updateRequestCount;
    window.getTotalTokensUsed = getTotalTokensUsed;
    window.updateTotalTokensUsed = updateTotalTokensUsed;
}