# Spam Email Detection using Hybrid Machine Learning and Fuzzy Logic

This repository contains a full-stack web application for detecting spam emails. It utilizes a hybrid approach, combining traditional Machine Learning models (Naive Bayes and SVM) with a Fuzzy Logic layer to make more robust and explainable predictions.

## 🚀 Features
- **Hybrid AI Engine**: Combines Probabilistic (Naive Bayes), Geometric (SVM) machine learning models, and Fuzzy Logic for accurate decision making.
- **Explainable AI (XAI)**: Displays why an email was classified as Spam or Ham by providing confidence scores, ML probabilities, and fuzzy logic explanations.
- **Heuristics Analysis**: Extracts message length, suspicious character counts, and keyword frequency to improve detection accuracy.
- **Modern UI/UX**: A responsive and interactive frontend built with Next.js, Framer Motion, and Tailwind CSS.
- **RESTful API**: A fast Python backend built on FastAPI.
- **Simple Setup**: Includes batch scripts for automated setup and launch.

## 🛠️ Technology Stack
### Frontend
- Next.js (React Framework)
- Tailwind CSS (Styling)
- Recharts (Data Visualization)
- Framer Motion (Animations)
- Axios (API requests)

### Backend
- Python 3.8+
- FastAPI
- Scikit-Learn (ML Models: Naive Bayes, SVM, TF-IDF Vectorizer)
- Uvicorn (ASGI Server)
- Pandas & Joblib (Data processing & model saving)
- SCikit-Fuzzy / Custom Fuzzy Logic (Decision mapping)

## 📁 Project Structure
```text
SCPROJECT/
├── backend/
│   ├── app.py                  # FastAPI Application Entry
│   ├── train_models.py         # Script to train ML models & save them
│   ├── fuzzy_logic.py          # Fuzzy Logic interpretation rules
│   ├── download_data.py        # Script to download/prepare the dataset
│   ├── data/                   # Directory for storing dataset CSVs
│   ├── models/                 # Directory for storing trained .pkl models
│   ├── static/                 # JSON metrics and other static assets
│   └── venv/                   # Python Virtual Environment
├── frontend/
│   ├── src/                    # Next.js Application Source Code
│   ├── package.json            # Node.js dependencies
│   ├── tailwind.config.ts      # Tailwind CSS configuration
│   └── next.config.mjs         # Next.js configuration
├── run_all.bat                 # One-click startup script for Windows
└── README.md                   # Project Documentation
```

## ⚙️ Prerequisites
Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **Python** (v3.8 or higher recommended)

## 💻 Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone <your-github-repo-url>
   cd SCPROJECT
   ```

2. **Backend Setup (First Time)**
   Open a terminal in the `backend` folder and run the following:
   ```bash
   cd backend
   python -m venv venv
   .\venv\Scripts\activate      # For Windows
   # source venv/bin/activate   # For Mac/Linux (if applicable)
   pip install fastapi uvicorn scikit-learn pandas joblib pydantic
   python download_data.py      # Only if data needs downloading (optional depending on setup)
   python train_models.py       # This generates the .pkl models and metric files!
   cd ..
   ```

3. **Frontend Setup (First Time)**
   Open a terminal in the `frontend` folder and run the following:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

## 🏃‍♂️ How to Run the App

The absolute easiest way to start both the frontend and backend servers on Windows is to double-click the included batch script:

**`run_all.bat`**

This will automatically:
1. Verify frontend dependencies (`npm install`).
2. Start the FastAPI backend on `http://localhost:8000`.
3. Start the Next.js frontend on `http://localhost:3000`.

Alternatively, you can run them manually in separate terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
.\venv\Scripts\activate
uvicorn app:app --reload --port 8000
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

## 🧪 Usage
Once both servers are running:
1. Open your browser and navigate to `http://localhost:3000`.
2. Paste or type an email's content into the provided text box.
3. Click "Analyze Email".
4. View the dashboard to see probabilities from individual ML models, heuristic factors, and the final combined fuzzy logic conclusion.

## 🤝 Contribution & Maintenance
Feel free to open issues or submit pull requests for any feature enhancements or bug fixes.
