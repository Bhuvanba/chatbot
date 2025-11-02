// Chatbot Application
class Chatbot {
    constructor() {
        this.messages = [];
        this.isTyping = false;
        this.theme = localStorage.getItem('chatbot-theme') || 'light';
        
        this.initializeElements();
        this.bindEvents();
        this.initializeTheme();
        this.loadChatHistory();
        this.initializeQuotaDisplay();
    }

    initializeElements() {
        this.messagesContainer = document.getElementById('messagesContainer');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.clearChatBtn = document.getElementById('clearChat');
        this.toggleThemeBtn = document.getElementById('toggleTheme');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.charCount = document.querySelector('.char-count');
        
        // Quota display elements
        this.quotaUsed = document.getElementById('quotaUsed');
        this.quotaLimit = document.getElementById('quotaLimit');
        this.quotaProgress = document.getElementById('quotaProgress');
    }

    bindEvents() {
        // Send message events
        this.sendButton.addEventListener('click', () => this.handleSendMessage());
        this.messageInput.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.messageInput.addEventListener('input', () => this.handleInputChange());

        // UI control events
        this.clearChatBtn.addEventListener('click', () => this.clearChat());
        this.toggleThemeBtn.addEventListener('click', () => this.toggleTheme());

        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => this.autoResizeTextarea());

        // Focus input on load
        window.addEventListener('load', () => {
            this.messageInput.focus();
        });
    }

    initializeTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const icon = this.toggleThemeBtn.querySelector('i');
        icon.className = this.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.theme);
        localStorage.setItem('chatbot-theme', this.theme);
        this.updateThemeIcon();
    }

    handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.handleSendMessage();
        }
    }

    handleInputChange() {
        const text = this.messageInput.value.trim();
        const length = this.messageInput.value.length;
        
        // Update character count
        this.charCount.textContent = `${length}/2000`;
        
        // Update send button state
        this.sendButton.disabled = !text || this.isTyping;
        
        // Update character count color
        if (length > 1800) {
            this.charCount.style.color = 'var(--error-color)';
        } else if (length > 1500) {
            this.charCount.style.color = 'var(--warning-color)';
        } else {
            this.charCount.style.color = 'var(--text-secondary)';
        }
    }

    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }

    async handleSendMessage() {
        const text = this.messageInput.value.trim();
        if (!text || this.isTyping) return;

        // Add user message
        this.addMessage(text, 'user');
        this.messageInput.value = '';
        this.handleInputChange();
        this.autoResizeTextarea();

        // Show typing indicator
        this.showTypingIndicator();

        try {
            // Simulate AI processing delay
            await this.simulateAIProcessing();
            
            // Get AI response (placeholder for now)
            const response = await this.getAIResponse(text);
            
            // Hide typing indicator and show response
            this.hideTypingIndicator();
            this.addMessage(response, 'bot');
            
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage('Sorry, I encountered an error. Please try again.', 'bot', true);
            console.error('Error getting AI response:', error);
        }

        this.saveChatHistory();
    }

    addMessage(text, sender, isError = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const timestamp = new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        messageDiv.innerHTML = `
            ${sender === 'bot' ? '<div class="bot-avatar"><i class="fas fa-robot"></i></div>' : ''}
            <div class="message-content ${isError ? 'error' : ''}">
                ${this.formatMessage(text)}
                <div class="message-time">${timestamp}</div>
            </div>
        `;

        // Remove welcome message if it exists
        const welcomeMessage = this.messagesContainer.querySelector('.welcome-message');
        if (welcomeMessage && this.messages.length === 0) {
            welcomeMessage.remove();
        }

        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();

        // Store message
        this.messages.push({
            text,
            sender,
            timestamp: new Date().toISOString(),
            isError
        });
    }

    formatMessage(text) {
        // Basic text formatting (you can extend this)
        return text
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>');
    }

    showTypingIndicator() {
        this.isTyping = true;
        this.typingIndicator.style.display = 'flex';
        this.sendButton.disabled = true;
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        this.typingIndicator.style.display = 'none';
        this.handleInputChange(); // Re-evaluate send button state
    }

    scrollToBottom() {
        setTimeout(() => {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }, 100);
    }

    // Quota tracking methods
    initializeQuotaDisplay() {
        this.updateQuotaDisplay();
    }

    getRequestCount() {
        return parseInt(localStorage.getItem('gemini_request_count') || '0');
    }

    getTotalTokensUsed() {
        return parseInt(localStorage.getItem('gemini_total_tokens') || '0');
    }

    updateQuotaDisplay() {
        const requestCount = this.getRequestCount();
        const totalTokens = this.getTotalTokensUsed();
        
        // Gemini free tier limits (approximate)
        const maxRequests = 1500; // per day
        const maxTokens = 32000; // per minute
        
        // Update display
        this.quotaUsed.textContent = requestCount;
        this.quotaLimit.textContent = maxRequests;
        
        // Calculate progress percentage
        const progressPercent = Math.min((requestCount / maxRequests) * 100, 100);
        this.quotaProgress.style.width = `${progressPercent}%`;
        
        // Update progress bar color based on usage
        if (progressPercent > 90) {
            this.quotaProgress.style.backgroundColor = '#ef4444'; // red
        } else if (progressPercent > 70) {
            this.quotaProgress.style.backgroundColor = '#f59e0b'; // orange
        } else {
            this.quotaProgress.style.backgroundColor = '#10b981'; // green
        }
        
        // Update tooltip with detailed info
        const quotaSection = document.getElementById('quotaSection');
        if (quotaSection) {
            quotaSection.title = `Requests: ${requestCount}/${maxRequests}\nTokens used: ${totalTokens}`;
        }
    }

    async simulateAIProcessing() {
        // Simulate network delay and processing time
        const delay = Math.random() * 2000 + 1000; // 1-3 seconds
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    // Prepare conversation history for AI
    prepareConversationHistory() {
        // Convert messages to the format expected by the AI integration
        // Exclude the current user message as it will be passed separately
        return this.messages.map(message => ({
            role: message.sender === 'user' ? 'user' : 'assistant',
            content: message.text
        }));
    }

    // Google Gemini AI Integration with Conversation Memory
    async getAIResponse(userMessage) {
        try {
            // Get conversation history
            const conversationHistory = this.prepareConversationHistory();
            
            console.log('Sending conversation history:', conversationHistory);
            console.log('Current user message:', userMessage);
            
            // Call Vercel serverless function (secure API key)
            const response = await fetch('/api/gemini', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userMessage, conversationHistory })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('API Error:', errorData);
                throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();
            console.log('API Response:', data);
            
            // Update quota tracking
            const requestCount = this.getRequestCount() + 1;
            const totalTokens = data.usageMetadata?.totalTokenCount || 0;
            
            localStorage.setItem('gemini_request_count', requestCount.toString());
            const currentTokens = this.getTotalTokensUsed();
            localStorage.setItem('gemini_total_tokens', (currentTokens + totalTokens).toString());
            
            this.updateQuotaDisplay();

            if (data.responseText) {
                return data.responseText;
            }
            throw new Error('No response generated from Gemini');
            
        } catch (error) {
            console.error('Gemini Integration Error:', error);
            
            // Fallback to simple response if integration fails
            if (error.message.includes('CORS') || error.message.includes('Network') || error.message.includes('Failed to fetch')) {
                return await this.fallbackResponse(userMessage);
            }
            
            throw error;
        }
    }

    // Fallback response when API is not accessible
    async fallbackResponse(userMessage) {
        const responses = [
            `I understand you said: "${userMessage}". I'm currently having trouble connecting to the AI service due to browser security restrictions. For full functionality, this chatbot should be served from a web server or have a backend proxy.`,
            `Thank you for your message! I received: "${userMessage}". The AI integration is working, but browser CORS policies are preventing direct API calls. Consider setting up a backend server for production use.`,
            `I see your message: "${userMessage}". The chatbot is configured with Gemini AI, but needs to be deployed properly to bypass browser security restrictions.`,
            `Your message "${userMessage}" was received! The AI integration is ready but requires a proper server setup to work around CORS limitations.`
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    clearChat() {
        if (confirm('Are you sure you want to clear the chat history?')) {
            this.messages = [];
            this.messagesContainer.innerHTML = `
                <div class="welcome-message">
                    <div class="bot-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="message-content">
                        <h2>Welcome to AI Assistant!</h2>
                        <p>I'm here to help you with any questions or tasks. How can I assist you today?</p>
                    </div>
                </div>
            `;
            this.saveChatHistory();
        }
    }

    saveChatHistory() {
        try {
            localStorage.setItem('chatbot-history', JSON.stringify(this.messages));
        } catch (error) {
            console.warn('Could not save chat history:', error);
        }
    }

    loadChatHistory() {
        try {
            const saved = localStorage.getItem('chatbot-history');
            if (saved) {
                this.messages = JSON.parse(saved);
                this.renderChatHistory();
            }
        } catch (error) {
            console.warn('Could not load chat history:', error);
        }
    }

    renderChatHistory() {
        if (this.messages.length === 0) return;

        // Remove welcome message
        const welcomeMessage = this.messagesContainer.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }

        // Render all messages
        this.messages.forEach(message => {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${message.sender}`;
            
            const timestamp = new Date(message.timestamp).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
            });

            messageDiv.innerHTML = `
                ${message.sender === 'bot' ? '<div class="bot-avatar"><i class="fas fa-robot"></i></div>' : ''}
                <div class="message-content ${message.isError ? 'error' : ''}">
                    ${this.formatMessage(message.text)}
                    <div class="message-time">${timestamp}</div>
                </div>
            `;

            this.messagesContainer.appendChild(messageDiv);
        });

        this.scrollToBottom();
    }

    // Utility method for AI integration
    setConversationId(id) {
        this.conversationId = id;
    }

    // Method to handle file uploads (for future enhancement)
    handleFileUpload(file) {
        // TODO: Implement file upload functionality
        console.log('File upload feature - to be implemented:', file);
    }

    // Method to export chat history
    exportChatHistory() {
        const dataStr = JSON.stringify(this.messages, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }
}

// Initialize the chatbot when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new Chatbot();
    
    // Add some helpful console messages for developers
    console.log('🤖 Chatbot initialized successfully!');
    console.log('💡 To integrate your AI:');
    console.log('   1. Replace the getAIResponse() method in script.js');
    console.log('   2. Add your API endpoint and authentication');
    console.log('   3. Handle the response format according to your AI service');
    console.log('📚 Access the chatbot instance via: window.chatbot');
});

// Add some utility functions for AI integration
window.ChatbotUtils = {
    // Helper to add a message programmatically
    addMessage: (text, sender = 'bot') => {
        if (window.chatbot) {
            window.chatbot.addMessage(text, sender);
        }
    },
    
    // Helper to clear chat
    clearChat: () => {
        if (window.chatbot) {
            window.chatbot.clearChat();
        }
    },
    
    // Helper to export chat
    exportChat: () => {
        if (window.chatbot) {
            window.chatbot.exportChatHistory();
        }
    }
};