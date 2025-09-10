# Python Educational Chatbot - MVP Implementation Plan

## Backend Files (FastAPI)
1. **main.py** - FastAPI server with /chat endpoint
   - Gemini API integration
   - Python-only topic filtering
   - Bilingual support (Arabic/English)
   - CORS middleware for frontend communication

2. **requirements.txt** - Python dependencies
   - fastapi
   - uvicorn
   - google-generativeai
   - python-multipart

## Frontend Files (HTML/CSS/JS)
3. **index.html** - Main chat interface
   - Chat container with message bubbles
   - Input field and send button
   - Dark/Light mode toggle button
   - Responsive design

4. **style.css** - Styling for chat interface
   - Light/Dark theme variables
   - Chat bubble styles (user: right/blue, bot: left/gray)
   - Responsive design for mobile/desktop
   - Smooth transitions and animations

5. **script.js** - Frontend logic
   - Send messages to /chat endpoint
   - Display chat history
   - Dark/Light mode toggle functionality
   - Language detection and handling

## Documentation
6. **README.md** - Setup and usage instructions
   - Installation steps
   - How to run backend and frontend
   - API key configuration

## Implementation Strategy
- Keep it simple and functional (MVP approach)
- Focus on core features: Python-only chatbot with bilingual support
- Clean, modern UI with dark/light mode
- Proper error handling and user feedback