# Python Educational Chatbot | مساعد تعلم بايثون

A complete educational chatbot specialized in Python programming, supporting both Arabic and English languages.

## 🐍 Features | المميزات

### Backend Features
- **FastAPI-based REST API** with `/chat` endpoint
- **Gemini AI Integration** for intelligent responses
- **Python-only specialization** - only answers Python-related questions
- **Bilingual support** - responds in Arabic or English based on user input
- **Conversation history** maintenance for context-aware responses
- **Comprehensive error handling** and validation

### Frontend Features
- **Pure HTML/CSS/JavaScript** - no complex frameworks
- **Responsive design** - works on mobile and desktop
- **Dark/Light mode toggle** with persistent preferences
- **Real-time chat interface** with message bubbles
- **Loading indicators** and error handling
- **RTL support** for Arabic text
- **Code syntax highlighting** for Python code blocks

## 🚀 Quick Start | البدء السريع

### Prerequisites | المتطلبات المسبقة

1. **Python 3.8+** installed on your system
2. **Gemini API Key** from Google AI Studio
3. **Modern web browser** (Chrome, Firefox, Safari, Edge)

### Installation | التثبيت

1. **Clone or download the project files:**
   ```bash
   # Download all project files to a folder
   mkdir python-chatbot
   cd python-chatbot
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up your Gemini API Key:**
   
   **Option A: Environment Variable (Recommended)**
   ```bash
   # On Windows
   set GEMINI_API_KEY=your_api_key_here
   
   # On macOS/Linux
   export GEMINI_API_KEY=your_api_key_here
   ```
   
   **Option B: Create a .env file**
   ```bash
   # Create .env file in project root
   echo "GEMINI_API_KEY=your_api_key_here" > .env
   ```
   
   **How to get Gemini API Key:**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the generated key

### Running the Application | تشغيل التطبيق

1. **Start the Backend Server:**
   ```bash
   uvicorn main:app --reload
   ```
   
   You should see output like:
   ```
   INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
   INFO:     Started reloader process [xxxxx]
   INFO:     Started server process [xxxxx]
   INFO:     Waiting for application startup.
   INFO:     Application startup complete.
   ```

2. **Open the Frontend:**
   - Open `index.html` in your web browser
   - Or use a local server (recommended):
   ```bash
   # Using Python's built-in server
   python -m http.server 3000
   # Then open http://localhost:3000
   
   # Using Node.js (if installed)
   npx serve .
   ```

3. **Start Chatting:**
   - Type your Python-related questions in Arabic or English
   - The chatbot will respond in the same language you use
   - Try questions like:
     - "How do I create a list in Python?"
     - "كيف أنشئ قائمة في بايثون؟"
     - "What is a function?"
     - "ما هي الدالة في بايثون؟"

## 📁 Project Structure | هيكل المشروع

```
python-chatbot/
├── main.py              # FastAPI backend server
├── requirements.txt     # Python dependencies
├── index.html          # Main frontend page
├── style.css           # Styling and themes
├── script.js           # Frontend JavaScript logic
├── README.md           # This documentation
└── todo.md             # Development notes
```

## 🔧 Configuration | الإعدادات

### Backend Configuration
- **Server URL:** `http://localhost:8000` (default)
- **API Endpoint:** `/chat` for messages, `/health` for status
- **CORS:** Enabled for all origins (configure for production)

### Frontend Configuration
- **API URL:** Set in `script.js` (line 8)
- **Theme:** Automatically saved to localStorage
- **Languages:** Auto-detected based on user input

## 🎨 Customization | التخصيص

### Changing Colors
Edit CSS variables in `style.css`:
```css
:root {
    --user-bubble: #3b82f6;      /* User message color */
    --bot-bubble: #e2e8f0;       /* Bot message color */
    --bg-primary: #f8fafc;       /* Background color */
    /* ... more variables */
}
```

### Adding New Languages
1. Update language detection in `main.py` (`detect_language` function)
2. Add system prompts for new languages in `create_system_prompt`
3. Update frontend placeholders in `index.html` and `script.js`

### Modifying AI Behavior
Edit the system prompts in `main.py` (`create_system_prompt` function) to change how the AI responds.

## 🐛 Troubleshooting | حل المشاكل

### Common Issues

**1. "GEMINI_API_KEY not found" error:**
- Make sure you've set the environment variable correctly
- Restart your terminal after setting the environment variable
- Check that your API key is valid

**2. "Connection Error" in frontend:**
- Ensure the backend server is running on `http://localhost:8000`
- Check that there are no firewall restrictions
- Verify the API URL in `script.js` matches your backend URL

**3. "Module not found" errors:**
- Run `pip install -r requirements.txt` to install dependencies
- Make sure you're using Python 3.8 or higher
- Consider using a virtual environment

**4. CORS errors:**
- The backend is configured to allow all origins for development
- For production, update the CORS settings in `main.py`

### Testing the Backend
```bash
# Test if the server is running
curl http://localhost:8000/health

# Test the chat endpoint
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is Python?", "history": []}'
```

## 🔒 Security Notes | ملاحظات الأمان

- **API Key Security:** Never commit your API key to version control
- **CORS Configuration:** Restrict origins in production
- **Input Validation:** The backend validates and filters non-Python topics
- **Rate Limiting:** Consider adding rate limiting for production use

## 📝 Development | التطوير

### Adding New Features
1. **Backend:** Add new endpoints in `main.py`
2. **Frontend:** Update `script.js` and add corresponding UI in `index.html`
3. **Styling:** Modify `style.css` for visual changes

### Code Structure
- **Backend:** Follows FastAPI best practices with proper error handling
- **Frontend:** Uses modern JavaScript ES6+ features
- **Styling:** CSS custom properties for easy theming

## 🤝 Contributing | المساهمة

Feel free to contribute by:
- Reporting bugs
- Suggesting new features
- Improving documentation
- Adding support for more languages

## 📄 License | الترخيص

This project is open source and available under the MIT License.

---

**Happy Learning! | تعلم سعيد!** 🐍✨