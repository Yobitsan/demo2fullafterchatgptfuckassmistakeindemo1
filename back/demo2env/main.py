from fastapi import FastAPI,UploadFile, File,HTTPException
from pydantic import BaseModel
from ollama import chat
from pypdf import PdfReader
from io import BytesIO
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(title="Doc scanner")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","http://localhost:5174","http://localhost:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
class ChatRequest(BaseModel):
    question: str
pdf_text = ""
@app.post("/chat")
async def chat_with_ai(request: ChatRequest):
    theprompt="context:\n"+pdf_text+"\nquestion: "+request.question
    response = chat(
        model="llama3.2",
        messages=[
            {
                "role": "user",
                "content": theprompt
            }
        ]
    )

    return {
        "answer": response.message.content
    }
@app.post("/upload")
async def givepdf(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )
    contents = await file.read()

    pdf = PdfReader(
        BytesIO(contents)
    )
    global pdf_text
    text = ""

    for page in pdf.pages:
        text += page.extract_text() + "\n"
    pdf_text=text
    return {
        "text": text
    }