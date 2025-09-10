// Python Educational Chatbot Frontend JavaScript

/**
 * Main application class for the Python Educational Chatbot
 */
class PythonChatbot {
    constructor() {
        // API configuration
        this.apiUrl = 'http://127.0.0.1:8000'; // Backend server URL
        
        // Conversation history to maintain context
        this.conversationHistory = [];
        
        // DOM elements
        this.elements = {
            chatMessages: document.getElementById('chatMessages'),
            messageInput: document.getElementById('messageInput'),
            sendButton: document.getElementById('sendButton'),
            loadingIndicator: document.getElementById('loadingIndicator'),
            themeToggle: document.getElementById('themeToggle'),
            errorModal: document.getElementById('errorModal'),
            errorMessage: document.getElementById('errorMessage'),
            errorClose: document.getElementById('errorClose')
        };
        
        // Initialize the application
        this.init();
    }

    /**
     * Initialize the chatbot application
     */
    init() {
        this.setupEventListeners();
        this.setupTheme();
        this.setupWelcomeMessage();
        this.focusInput();
    }

    /**
     * Set up all event listeners
     */
    setupEventListeners() {
        // Send button click
        this.elements.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Enter key to send message, Shift+Enter for new line
        this.elements.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        this.elements.messageInput.addEventListener('input', () => {
            this.autoResizeTextarea();
        });
        
        // Theme toggle
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Error modal close
        this.elements.errorClose.addEventListener('click', () => this.hideError());
        
        // Close error modal when clicking outside
        this.elements.errorModal.addEventListener('click', (e) => {
            if (e.target === this.elements.errorModal) {
                this.hideError();
            }
        });
        
        // Escape key to close error modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.elements.errorModal.classList.contains('show')) {
                this.hideError();
            }
        });
    }

    /**
     * Set up theme functionality
     */
    setupTheme() {
        // Load saved theme preference
        const savedTheme = localStorage.getItem('chatbot-theme') || 'light';
        this.setTheme(savedTheme);
    }

    /**
     * Set up welcome message with current time
     */
    setupWelcomeMessage() {
        const welcomeTime = document.getElementById('welcomeTime');
        if (welcomeTime) {
            welcomeTime.textContent = this.formatTime(new Date());
        }
    }

    /**
     * Auto-resize textarea based on content
     */
    autoResizeTextarea() {
        const textarea = this.elements.messageInput;
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }

    /**
     * Focus on input field
     */
    focusInput() {
        this.elements.messageInput.focus();
    }

    /**
     * Send message to the chatbot
     */
    async sendMessage() {
        const message = this.elements.messageInput.value.trim();
        
        // Don't send empty messages
        if (!message) {
            return;
        }
        
        // Disable input while processing
        this.setInputState(false);
        
        // Add user message to chat
        this.addMessage('user', message);
        
        // Clear input
        this.elements.messageInput.value = '';
        this.autoResizeTextarea();
        
        // Show loading indicator
        this.showLoading();
        
        try {
            // Send request to backend
            const response = await this.callChatAPI(message);
            
            // Hide loading indicator
            this.hideLoading();
            
            // Add bot response to chat
            this.addMessage('assistant', response.response);
            
            // Update conversation history
            this.conversationHistory = response.history;
            
        } catch (error) {
            console.error('Error sending message:', error);
            this.hideLoading();
            this.showError('Unable to connect to the chatbot server. Please make sure the backend is running on http://localhost:8000');
        } finally {
            // Re-enable input
            this.setInputState(true);
            this.focusInput();
        }
    }

    /**
     * Call the chat API
     * @param {string} message - User message
     * @returns {Promise<Object>} API response
     */
    async callChatAPI(message) {
        const response = await fetch(`${this.apiUrl}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                history: this.conversationHistory
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    }

    /**
     * Add a message to the chat interface
     * @param {string} role - 'user' or 'assistant'
     * @param {string} content - Message content
     */
    addMessage(role, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}-message`;
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        // Handle different content types
        if (this.containsCode(content)) {
            messageContent.innerHTML = this.formatCodeBlocks(content);
        } else {
            messageContent.textContent = content;
        }
        
        // Add RTL class for Arabic text
        if (this.isArabicText(content)) {
            messageContent.classList.add('rtl');
        }
        
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = this.formatTime(new Date());
        
        messageDiv.appendChild(messageContent);
        messageDiv.appendChild(messageTime);
        
        this.elements.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    /**
     * Check if text contains code blocks
     * @param {string} text - Text to check
     * @returns {boolean} True if contains code
     */
    containsCode(text) {
        return text.includes('```') || text.includes('`');
    }

    /**
     * Format code blocks in text
     * @param {string} text - Text with potential code blocks
     * @returns {string} Formatted HTML
     */
    formatCodeBlocks(text) {
        // Replace code blocks (```)
        text = text.replace(/```(\w+)?\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
        
        // Replace inline code (`)
        text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
        
        // Convert line breaks to <br>
        text = text.replace(/\n/g, '<br>');
        
        return text;
    }

    /**
     * Check if text is primarily Arabic
     * @param {string} text - Text to check
     * @returns {boolean} True if Arabic
     */
    isArabicText(text) {
        const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
        return arabicRegex.test(text);
    }

    /**
     * Format timestamp
     * @param {Date} date - Date object
     * @returns {string} Formatted time
     */
    formatTime(date) {
        return date.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    /**
     * Scroll chat to bottom
     */
    scrollToBottom() {
        this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
    }

    /**
     * Set input state (enabled/disabled)
     * @param {boolean} enabled - Whether input should be enabled
     */
    setInputState(enabled) {
        this.elements.messageInput.disabled = !enabled;
        this.elements.sendButton.disabled = !enabled;
        
        if (enabled) {
            this.elements.messageInput.placeholder = "Ask me about Python... اسألني عن بايثون...";
        } else {
            this.elements.messageInput.placeholder = "Sending... جاري الإرسال...";
        }
    }

    /**
     * Show loading indicator
     */
    showLoading() {
        this.elements.loadingIndicator.classList.add('show');
        this.scrollToBottom();
    }

    /**
     * Hide loading indicator
     */
    hideLoading() {
        this.elements.loadingIndicator.classList.remove('show');
    }

    /**
     * Show error modal
     * @param {string} message - Error message
     */
    showError(message) {
        this.elements.errorMessage.textContent = message;
        this.elements.errorModal.classList.add('show');
    }

    /**
     * Hide error modal
     */
    hideError() {
        this.elements.errorModal.classList.remove('show');
    }

    /**
     * Toggle between light and dark themes
     */
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }

    /**
     * Set theme
     * @param {string} theme - 'light' or 'dark'
     */
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('chatbot-theme', theme);
        
        // Update theme toggle icon
        const themeIcon = this.elements.themeToggle.querySelector('.theme-icon');
        if (themeIcon) {
            themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    }

    /**
     * Check backend health
     */
    async checkBackendHealth() {
        try {
            const response = await fetch(`${this.apiUrl}/health`);
            const data = await response.json();
            console.log('Backend health:', data);
            return data.status === 'healthy';
        } catch (error) {
            console.error('Backend health check failed:', error);
            return false;
        }
    }
}

// Initialize the chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Create global chatbot instance
    window.pythonChatbot = new PythonChatbot();
    
    // Optional: Check backend health on startup
    window.pythonChatbot.checkBackendHealth().then(isHealthy => {
        if (!isHealthy) {
            console.warn('Backend server might not be running. Please start it with: uvicorn main:app --reload');
        }
    });
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PythonChatbot;
}