import os
import json
import joblib
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from wordcloud import WordCloud
import string
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, roc_curve, auc

# Provide NLTK data downloads
try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
    nltk.download('wordnet', quiet=True)
    nltk.download('punkt_tab', quiet=True)
except Exception:
    pass

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')
STATIC_DIR = os.path.join(os.path.dirname(__file__), 'static')
DATA_FILE = os.path.join(DATA_DIR, 'enron_spam.csv')

# Configure paths
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(STATIC_DIR, exist_ok=True)

lemmatizer = WordNetLemmatizer()

def preprocess_text(text):
    if not isinstance(text, str):
        return ""
    # 1. Lowercase conversion
    text = text.lower()
    # 2. Punctuation removal
    text = text.translate(str.maketrans('', '', string.punctuation))
    # 3. Tokenization
    try:
        tokens = word_tokenize(text)
    except LookupError:
        # Fallback if punkt isn't fully downloaded
        tokens = text.split()
        
    # 4. Stopword removal & 5. Lemmatization
    try:
        stop_words = set(stopwords.words('english'))
    except LookupError:
        stop_words = set()
        
    cleaned_tokens = [lemmatizer.lemmatize(word) for word in tokens if word not in stop_words and word.isalpha()]
    return ' '.join(cleaned_tokens)

def plot_confusion_matrix(cm, title, filename):
    plt.figure(figsize=(6, 5))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', cbar=False, 
                xticklabels=['Ham', 'Spam'], yticklabels=['Ham', 'Spam'])
    plt.title(title)
    plt.xlabel('Predicted')
    plt.ylabel('Actual')
    plt.tight_layout()
    plt.savefig(os.path.join(STATIC_DIR, filename))
    plt.close()

def plot_roc_curve(y_test, y_probs, title, filename):
    fpr, tpr, _ = roc_curve(y_test, y_probs)
    roc_auc = auc(fpr, tpr)
    plt.figure(figsize=(6, 5))
    plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (area = {roc_auc:.2f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate')
    plt.ylabel('True Positive Rate')
    plt.title(title)
    plt.legend(loc="lower right")
    plt.tight_layout()
    plt.savefig(os.path.join(STATIC_DIR, filename))
    plt.close()

def plot_wordcloud(text_series, title, filename):
    text = " ".join(text_series.dropna().tolist())
    if not text.strip():
        text = "empty"
    wordcloud = WordCloud(width=800, height=400, background_color='white', colormap='magma').generate(text)
    plt.figure(figsize=(10, 5))
    plt.imshow(wordcloud, interpolation='bilinear')
    plt.axis('off')
    plt.title(title)
    plt.tight_layout()
    plt.savefig(os.path.join(STATIC_DIR, filename))
    plt.close()
    
def train_and_evaluate():
    print("Loading data...")
    if not os.path.exists(DATA_FILE):
        print(f"Data file not found: {DATA_FILE}")
        return
        
    df = pd.read_csv(DATA_FILE)
    
    # The new user-provided dataset has columns 'text' and 'spam'
    text_col = 'text' if 'text' in df.columns else 'Message'
    label_col = 'spam' if 'spam' in df.columns else 'label' if 'label' in df.columns else 'Spam/Ham'
    
    # Keep only relevant columns
    df = df[[text_col, label_col]].dropna()
    
    if df[label_col].dtype == object:
        df[label_col] = df[label_col].map({'spam': 1, 'ham': 0}).fillna(0).astype(int)

    # Dataset Stats
    total_emails = len(df)
    spam_count = int(df[label_col].sum())
    ham_count = total_emails - spam_count
    spam_percentage = round((spam_count / total_emails) * 100, 2)
    ham_percentage = round((ham_count / total_emails) * 100, 2)
    avg_length = round(df[text_col].apply(lambda x: len(str(x))).mean(), 2)

    stats = {
        "total_emails": total_emails,
        "spam_count": spam_count,
        "ham_count": ham_count,
        "spam_percentage": spam_percentage,
        "ham_percentage": ham_percentage,
        "avg_length": avg_length
    }
    
    print("Preprocessing text...")
    df['cleaned_text'] = df[text_col].apply(preprocess_text)
    
    # Plot WordClouds
    print("Generating WordClouds...")
    plot_wordcloud(df[df[label_col] == 1]['cleaned_text'], 'Spam Word Cloud', 'spam_wordcloud.png')
    plot_wordcloud(df[df[label_col] == 0]['cleaned_text'], 'Ham Word Cloud', 'ham_wordcloud.png')
    
    print("TF-IDF Vectorization...")
    vectorizer = TfidfVectorizer(max_features=3000)
    X = vectorizer.fit_transform(df['cleaned_text'])
    y = df[label_col].values
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # 1. Naive Bayes
    print("Training Naive Bayes...")
    nb_model = MultinomialNB()
    nb_model.fit(X_train, y_train)
    
    y_pred_nb = nb_model.predict(X_test)
    y_prob_nb = nb_model.predict_proba(X_test)[:, 1]
    
    nb_metrics = {
        "accuracy": accuracy_score(y_test, y_pred_nb),
        "precision": precision_score(y_test, y_pred_nb, zero_division=0),
        "recall": recall_score(y_test, y_pred_nb, zero_division=0),
        "f1": f1_score(y_test, y_pred_nb, zero_division=0)
    }
    
    plot_confusion_matrix(confusion_matrix(y_test, y_pred_nb), 'Naive Bayes Confusion Matrix', 'cm_nb.png')
    plot_roc_curve(y_test, y_prob_nb, 'Naive Bayes ROC', 'roc_nb.png')
    
    # 2. SVM
    print("Training SVM...")
    svm_model = SVC(probability=True, kernel='linear', random_state=42)
    svm_model.fit(X_train, y_train)
    
    y_pred_svm = svm_model.predict(X_test)
    y_prob_svm = svm_model.predict_proba(X_test)[:, 1]
    
    svm_metrics = {
        "accuracy": accuracy_score(y_test, y_pred_svm),
        "precision": precision_score(y_test, y_pred_svm, zero_division=0),
        "recall": recall_score(y_test, y_pred_svm, zero_division=0),
        "f1": f1_score(y_test, y_pred_svm, zero_division=0)
    }
    
    plot_confusion_matrix(confusion_matrix(y_test, y_pred_svm), 'SVM Confusion Matrix', 'cm_svm.png')
    plot_roc_curve(y_test, y_prob_svm, 'SVM ROC', 'roc_svm.png')
    
    # Extract Feature Importance (from SVM linear kernel)
    feature_names = vectorizer.get_feature_names_out()
    coef = svm_model.coef_.toarray()[0]
    top_spam_indices = coef.argsort()[-20:][::-1]
    top_ham_indices = coef.argsort()[:20]
    
    top_spam_features = [{"word": feature_names[i], "weight": float(coef[i])} for i in top_spam_indices]
    top_ham_features = [{"word": feature_names[i], "weight": float(coef[i])} for i in top_ham_indices]
    
    # Plot feature importance
    plt.figure(figsize=(10, 6))
    words = [f["word"] for f in top_spam_features[:10]]
    weights = [f["weight"] for f in top_spam_features[:10]]
    sns.barplot(x=weights, y=words, palette="Reds_r")
    plt.title('Top 10 Spam Keywords (SVM Feature Importance)')
    plt.tight_layout()
    plt.savefig(os.path.join(STATIC_DIR, 'feature_importance.png'))
    plt.close()

    # Save metrics
    metrics = {
        "dataset": stats,
        "models": {
            "naive_bayes": nb_metrics,
            "svm": svm_metrics
        },
        "top_spam_features": top_spam_features,
        "top_ham_features": top_ham_features
    }
    
    with open(os.path.join(STATIC_DIR, 'metrics.json'), 'w') as f:
        json.dump(metrics, f, indent=4)
        
    print("Saving models...")
    joblib.dump(nb_model, os.path.join(MODELS_DIR, 'nb_model.pkl'))
    joblib.dump(svm_model, os.path.join(MODELS_DIR, 'svm_model.pkl'))
    joblib.dump(vectorizer, os.path.join(MODELS_DIR, 'tfidf_vectorizer.pkl'))
    print("Training complete! Metrics and visuals generated.")

if __name__ == "__main__":
    train_and_evaluate()
