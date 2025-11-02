# AI Chatbot Interface

A modern, responsive chatbot interface ready for AI integration.

## Features

- 🎨 Modern, clean UI with dark/light theme support
- 📱 Fully responsive design
- ⌨️ Keyboard shortcuts (Enter to send, Shift+Enter for new line)
- 💾 Local chat history storage
- 🎭 Typing indicators and smooth animations
- ♿ Accessibility features
- 🔧 Easy AI integration structure

## Quick Start

### Option 1: Open Directly
Simply open `index.html` in your web browser.

### Option 2: Local Server (Recommended)
For full functionality, serve the files through a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000`

## AI Integration

The chatbot is ready for AI integration. Replace the placeholder in `script.js`:

### 1. Find the `getAIResponse()` method in `script.js`

### 2. Replace the placeholder with your AI service:

```javascript
async getAIResponse(userMessage) {
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer YOUR_API_KEY'
            },
            body: JSON.stringify({
                message: userMessage,
                conversation_id: this.conversationId
            })
        });
        
        if (!response.ok) {
            throw new Error('AI service error');
        }
        
        const data = await response.json();
        return data.response;
        
    } catch (error) {
        console.error('AI Integration Error:', error);
        throw error;
    }
}
```

### 3. Popular AI Services Integration Examples:

#### OpenAI GPT
```javascript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_OPENAI_API_KEY'
    },
    body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: userMessage }]
    })
});
```

#### Anthropic Claude
```javascript
const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'x-api-key': 'YOUR_ANTHROPIC_API_KEY'
    },
    body: JSON.stringify({
        model: 'claude-3-sonnet-20240229',
        messages: [{ role: 'user', content: userMessage }]
    })
});
```

#### Custom Backend
```javascript
const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        message: userMessage,
        session_id: this.conversationId
    })
});
```

## File Structure

```
chatbot/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling and themes
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Customization

### Themes
The chatbot supports light and dark themes. Modify CSS variables in `styles.css`:

```css
:root {
    --primary-color: #007bff;
    --background-color: #ffffff;
    /* ... other variables */
}
```

### Styling
All styles are in `styles.css` with CSS custom properties for easy customization.

### Functionality
Main chatbot logic is in the `Chatbot` class in `script.js`.

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## License

This project is open source and available under the MIT License.