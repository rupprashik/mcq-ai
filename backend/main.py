from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
import os, json, re

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class GenerateRequest(BaseModel):
    topic: str | None = None
    document_text: str | None = None
    num_questions: int = 10
    difficulty: str = "Medium"

@app.post("/api/generate")
async def generate_questions(req: GenerateRequest):
    if not req.topic and not req.document_text:
        raise HTTPException(status_code=400, detail="Provide a topic or document text")

    context = (
        f"Based on the following document content:\n---\n{req.document_text[:10000]}\n---\n"
        if req.document_text
        else f'About the topic: "{req.topic}"\n'
    )

    prompt = f"""{context}
Generate exactly {req.num_questions} multiple choice questions. Difficulty: {req.difficulty}.
Return ONLY a valid JSON array, no markdown fences, no extra text:
[{{"question":"...","options":["A text","B text","C text","D text"],"correct":0,"explanation":"Brief explanation."}}]
"correct" is the 0-based index of the right option. All 4 options should be plausible."""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            max_tokens=2000,
            messages=[
                {
                    "role": "system",
                    "content": "You are a JSON generator. You must respond with ONLY a valid JSON array. No markdown, no backticks, no explanation, no extra text. Just the raw JSON array."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )
        text = response.choices[0].message.content or ""

        # Strip markdown code blocks if model adds them
        text = text.strip()
        text = text.replace("```json", "").replace("```", "").strip()

        # Extract JSON array
        match = re.search(r'\[[\s\S]*\]', text)
        if not match:
            raise ValueError("Could not parse JSON from response")

        questions = json.loads(match.group())
        return {"questions": questions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
def health():
    return {"status": "ok"}
