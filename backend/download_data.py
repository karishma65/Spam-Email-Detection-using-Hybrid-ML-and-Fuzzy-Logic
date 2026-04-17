import os
import requests
import pandas as pd

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
DATA_FILE = os.path.join(DATA_DIR, 'enron_spam.csv')

def download_dataset():
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
        
    if os.path.exists(DATA_FILE):
        print("Dataset already downloaded.")
        return
        
    print("Downloading Enron Spam Dataset... this might take a minute.")
    # We will use the Kaggle or GitHub dataset.
    # We'll use a subset of spam and ham from a public CSV
    url = "https://raw.githubusercontent.com/MWiechmann/enron_spam_data/master/enron_spam_data.csv"
    
    try:
        response = requests.get(url, stream=True)
        response.raise_for_status()
        with open(DATA_FILE, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        print("Download complete.")
        
        # Verify and shrink for faster training if needed
        df = pd.read_csv(DATA_FILE)
        # We need to drop columns with all mostly null, we care about 'Message' and 'Spam/Ham'
        if 'Message' in df.columns and 'Spam/Ham' in df.columns:
            # Let's map Spam/Ham to 0=ham, 1=spam if not already
            # MWiechmann dataset has 'Spam/Ham' as 'spam' and 'ham'
            df = df[['Message', 'Spam/Ham']].dropna()
            df['label'] = df['Spam/Ham'].map({'spam': 1, 'ham': 0}).fillna(0).astype(int)
            df['text'] = df['Message']
            
            # Since training SVM on 33k rows is extremely slow without an optimized kernel or approximation,
            # Let's sample 5000 rows for the demo
            df_sample = df.sample(n=5000, random_state=42)
            df_sample[['text', 'label']].to_csv(DATA_FILE, index=False)
            print("Dataset processed and sampled down to 5000 instances for faster project execution.")
            
    except Exception as e:
        print(f"Error downloading dataset: {e}")
        # Create a tiny mock dataset as fallback
        print("Creating fallback mock dataset.")
        df = pd.DataFrame({
            "text": [
                "Win a free iPhone now! limited time offer click here.",
                "Hey John, can we meet for lunch tomorrow at 12?",
                "Urgent! Your account has been compromised. Please update your details immediately.",
                "Please review the attached quarterly financial report before the meeting.",
                "Congratulations! You have been selected for a $1000 Walmart gift card cash prize.",
                "The project deadline is extended to next Friday. Let me know if you need help.",
                "Claim your lottery winnings now! Send $50 fee to process your payment.",
                "Sounds good, I'll review the pull request and merge it today."
            ],
            "label": [1, 0, 1, 0, 1, 0, 1, 0]
        })
        df.to_csv(DATA_FILE, index=False)

if __name__ == "__main__":
    download_dataset()
