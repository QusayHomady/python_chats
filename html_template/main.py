# Python Educational Chatbot Backend
# FastAPI server with Gemini AI integration

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import google.generativeai as genai
from google.generativeai.types import GenerationConfig
import os
import re

# Initialize FastAPI app
app = FastAPI(title="Python Educational Chatbot", version="1.0.0")

# Configure CORS to allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini AI
# Note: You need to set your GEMINI_API_KEY environment variable
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    # Corrected: Use a Gemini model, which supports 'temperature'
    model = genai.GenerativeModel('gemini-1.5-flash')
else:
    model = None
    print("Warning: GEMINI_API_KEY not found. Please set your API key.")

# Request/Response models
class Message(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[Message] = []

class ChatResponse(BaseModel):
    response: str
    history: List[Message]

def is_python_related(text: str) -> bool:
    """
    Check if the user's question is related to Python programming.
    Returns True if Python-related, False otherwise.
    """
    # Convert to lowercase for case-insensitive matching
    text_lower = text.lower()
    
    # Python-related keywords
    python_keywords = [
        'python', 'بايثون', 'بايثن',
        'django', 'flask', 'fastapi',
        'pandas', 'numpy', 'matplotlib',
        'pip', 'conda', 'virtualenv',
        'function', 'class', 'variable', 'loop',
        'list', 'dict', 'tuple', 'set',
        'import', 'def', 'if', 'else', 'for', 'while',
        'try', 'except', 'lambda', 'yield',
        'دالة', 'متغير', 'قائمة', 'قاموس', 'حلقة',
        'استيراد', 'تعريف', 'شرط', 'تكرار'
    ]
    
    # Check if any Python keyword exists in the text
    for keyword in python_keywords:
        if keyword in text_lower:
            return True
    
    # Additional check for code-like patterns
    code_patterns = [
        r'def\s+\w+\(',  # function definition
        r'import\s+\w+',  # import statement
        r'from\s+\w+\s+import',  # from import
        r'print\s*\(',  # print function
        r'if\s+.*:',  # if statement
        r'for\s+.*:',  # for loop
        r'while\s+.*:',  # while loop
        r'class\s+\w+',  # class definition
    ]
    
    for pattern in code_patterns:
        if re.search(pattern, text_lower):
            return True
    
    return False

def detect_language(text: str) -> str:
    """
    Detect if the text is in Arabic or English.
    Returns 'ar' for Arabic, 'en' for English.
    """
    # Check for Arabic characters
    arabic_pattern = re.compile(r'[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]')
    
    if arabic_pattern.search(text):
        return 'ar'
    else:
        return 'en'

def create_system_prompt(language: str) -> str:
    """
    Create system prompt based on detected language.
    """
    if language == 'ar':
        return """أنت مساعد ذكي متخصص في لغة البرمجة Python فقط. 
مهمتك هي مساعدة المتعلمين في فهم وتعلم Python.

قواعد مهمة:
1. أجب فقط على الأسئلة المتعلقة بـ Python
2. إذا سُئلت عن موضوع خارج Python، قل: "عذرًا، يمكنني المساعدة فقط في لغة بايثون."
3. اجعل إجاباتك واضحة ومفيدة للمتعلمين
4. استخدم أمثلة عملية عند الإمكان
5. أجب باللغة العربية"""
    else:
        return """You are an AI assistant specialized only in Python programming language.
Your mission is to help learners understand and learn Python.

Important rules:
1. Only answer questions related to Python
2. If asked about topics outside Python, say: "Sorry, I can only help with Python programming."
3. Make your answers clear and helpful for learners
4. Use practical examples when possible
5. Answer in English"""

@app.get("/")
async def root():
    """Root endpoint to check if the API is running."""
    return {"message": "Python Educational Chatbot API is running!"}

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Main chat endpoint that processes user messages and returns AI responses.
    
    Args:
        request: ChatRequest containing user message and conversation history
        
    Returns:
        ChatResponse with AI response and updated conversation history
    """
    try:
        # Check if Gemini API is configured
        if not model:
            raise HTTPException(
                status_code=500, 
                detail="Gemini API not configured. Please set GEMINI_API_KEY environment variable."
            )
        
        user_message = request.message.strip()
        
        # Check if the question is Python-related
        if not is_python_related(user_message):
            # Detect language to respond appropriately
            language = detect_language(user_message)
            
            if language == 'ar':
                non_python_response = "عذرًا، يمكنني المساعدة فقط في لغة بايثون."
            else:
                non_python_response = "Sorry, I can only help with Python programming."
            
            # Update history with user message and bot response
            updated_history = request.history + [
                Message(role="user", content=user_message),
                Message(role="assistant", content=non_python_response)
            ]
            
            return ChatResponse(
                response=non_python_response,
                history=updated_history
            )
        
        # Detect language for system prompt
        language = detect_language(user_message)
        system_prompt = create_system_prompt(language)
        
        # Prepare conversation context for Gemini
        conversation_context = [
            {"role": "user", "parts": [system_prompt]},
            {"role": "model", "parts": [
                "I am ready to help. Please ask your Python-related question." if language == 'en' else "أنا جاهز للمساعدة. تفضل بسؤالك عن بايثون."
            ]}
        ]

        # Add conversation history
        for msg in request.history:
            # Use appropriate role names for Gemini API
            role = "user" if msg.role == "user" else "model"
            conversation_context.append({"role": role, "parts": [msg.content]})
        
        # Add current user message
        conversation_context.append({"role": "user", "parts": [user_message]})
        
        # Generate response using Gemini
        response = model.generate_content(
            contents=conversation_context,
            generation_config=GenerationConfig(
                temperature=0.2,
                max_output_tokens=500
            )
        )
        
        ai_response = response.text
        
        # Update conversation history
        updated_history = request.history + [
            Message(role="user", content=user_message),
            Message(role="assistant", content=ai_response)
        ]
        
        return ChatResponse(
            response=ai_response,
            history=updated_history
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc() 
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "gemini_configured": model is not None}

# Run the server
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)