import os
import json
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Dict, Any

from train_models import preprocess_text
from fuzzy_logic import calculate_fuzzy_confidence

app = FastAPI(title="Spam Detection Analytics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths
MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')
STATIC_DIR = os.path.join(os.path.dirname(__file__), 'static')

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Load Models
try:
    nb_model = joblib.load(os.path.join(MODELS_DIR, 'nb_model.pkl'))
    svm_model = joblib.load(os.path.join(MODELS_DIR, 'svm_model.pkl'))
    vectorizer = joblib.load(os.path.join(MODELS_DIR, 'tfidf_vectorizer.pkl'))
except Exception as e:
    print(f"Models not loaded properly. Ensure train_models.py has completed: {e}")

class EmailInput(BaseModel):
    text: str

@app.get("/metrics")
def get_metrics():
    metrics_file = os.path.join(STATIC_DIR, 'metrics.json')
    if os.path.exists(metrics_file):
        with open(metrics_file, 'r') as f:
            return json.load(f)
    return {"message": "Metrics not available. Run train_models.py first."}

@app.post("/analyze")
def analyze_email(data: EmailInput):
    text = data.text
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
        
    cleaned_str = preprocess_text(text)
    
    # Feature engineering for fuzzy rules
    words = text.split()
    total_words = len(words)
    suspicious_chars = ["$", "!", "%", "£", "*", "&", "#"]
    sym_count = sum(text.count(ch) for ch in suspicious_chars)
    msg_length = len(text)
    
    # Simple keyword frequency (using top words from training metrics)
    metrics_file = os.path.join(STATIC_DIR, 'metrics.json')
    keyword_count = 0
    if os.path.exists(metrics_file):
        with open(metrics_file, 'r') as f:
            metrics = json.load(f)
            top_spam = [item['word'] for item in metrics.get('top_spam_features', [])]
            keyword_count = sum(1 for w in words if w.lower() in top_spam)
            
    # ML Prediction
    vec_text = vectorizer.transform([cleaned_str])
    
    nb_prob = nb_model.predict_proba(vec_text)[0][1]
    nb_pred = int(nb_model.predict(vec_text)[0])
    
    svm_prob = svm_model.predict_proba(vec_text)[0][1]
    svm_pred = int(svm_model.predict(vec_text)[0])
    
    # We take average probability or SVM since it's more definitive
    avg_prob = (nb_prob + svm_prob) / 2
    
    # Fuzzy decision logic
    fuzzy_result = calculate_fuzzy_confidence(
        ml_prob_val=avg_prob,
        keyword_count=keyword_count,
        total_words=total_words,
        sym_count=sym_count,
        length=msg_length
    )
    
    # Final Result
    is_spam = bool(fuzzy_result['confidence_score'] >= 50)
    classification = "Spam" if is_spam else "Ham"
    
    return {
        "prediction": classification,
        "is_spam": is_spam,
        "confidence_score": float(fuzzy_result['confidence_score']),
        "probabilities": {
            "Naive_Bayes": float(round(nb_prob * 100, 2)),
            "SVM": float(round(svm_prob * 100, 2)),
            "Average": float(round(avg_prob * 100, 2))
        },
        "fuzzy_explanation": fuzzy_result['explanation'],
        "heuristics": fuzzy_result['metrics']
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
