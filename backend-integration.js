// Custom Backend Integration Example
async getAIResponse(userMessage) {
    try {
        const response = await fetch('/api/chat', { // Your backend endpoint
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Add authentication headers if needed
                // 'Authorization': 'Bearer YOUR_TOKEN'
            },
            body: JSON.stringify({
                message: userMessage,
                conversation_id: this.conversationId,
                user_id: this.userId, // if you have user management
                timestamp: new Date().toISOString()
            })
        });

        if (!response.ok) {
            throw new Error(`Backend error: ${response.status}`);
        }

        const data = await response.json();
        
        // Handle different response formats
        if (data.success) {
            return data.message || data.response || data.reply;
        } else {
            throw new Error(data.error || 'Unknown backend error');
        }

    } catch (error) {
        console.error('Backend Integration Error:', error);
        throw new Error('Sorry, I encountered an error. Please try again.');
    }
}

// Example backend response formats:
// Option 1: { "success": true, "message": "AI response here" }
// Option 2: { "response": "AI response here" }
// Option 3: { "reply": "AI response here", "conversation_id": "123" }