import numpy as np
import skfuzzy as fuzz
from skfuzzy import control as ctrl

# Define Fuzzy Variables
# Antecedents (Inputs)
ml_prob = ctrl.Antecedent(np.arange(0, 101, 1), 'ml_prob')
keyword_freq = ctrl.Antecedent(np.arange(0, 51, 1), 'keyword_freq') # Percentage of words that are spam keywords
suspicious_sym = ctrl.Antecedent(np.arange(0, 21, 1), 'suspicious_sym') # Count of $ ! % etc
msg_length = ctrl.Antecedent(np.arange(0, 1001, 1), 'msg_length')

# Consequent (Output)
spam_confidence = ctrl.Consequent(np.arange(0, 101, 1), 'spam_confidence')

# Membership Functions
# ML Probability (from NB or SVM)
ml_prob['low'] = fuzz.trapmf(ml_prob.universe, [0, 0, 30, 50])
ml_prob['medium'] = fuzz.trimf(ml_prob.universe, [30, 50, 70])
ml_prob['high'] = fuzz.trapmf(ml_prob.universe, [50, 70, 100, 100])

# Keyword Frequency (%)
keyword_freq['low'] = fuzz.trapmf(keyword_freq.universe, [0, 0, 5, 10])
keyword_freq['medium'] = fuzz.trimf(keyword_freq.universe, [5, 15, 25])
keyword_freq['high'] = fuzz.trapmf(keyword_freq.universe, [15, 30, 50, 50])

# Suspicious Symbols (Count)
suspicious_sym['low'] = fuzz.trapmf(suspicious_sym.universe, [0, 0, 2, 5])
suspicious_sym['high'] = fuzz.trapmf(suspicious_sym.universe, [3, 8, 20, 20])

# Message Length
msg_length['short'] = fuzz.trapmf(msg_length.universe, [0, 0, 50, 100])
msg_length['medium'] = fuzz.trimf(msg_length.universe, [50, 150, 300])
msg_length['long'] = fuzz.trapmf(msg_length.universe, [150, 300, 1000, 1000])

# Spam Confidence (%)
spam_confidence['low'] = fuzz.trapmf(spam_confidence.universe, [0, 0, 30, 50])
spam_confidence['medium'] = fuzz.trimf(spam_confidence.universe, [30, 50, 70])
spam_confidence['high'] = fuzz.trapmf(spam_confidence.universe, [50, 80, 100, 100])

# Fuzzy Rules
rules = [
    # If ML is high, we strongly suspect spam
    ctrl.Rule(ml_prob['high'] & keyword_freq['high'], spam_confidence['high']),
    ctrl.Rule(ml_prob['high'] & suspicious_sym['high'], spam_confidence['high']),
    ctrl.Rule(ml_prob['high'] & keyword_freq['low'], spam_confidence['medium']),
    
    # If ML is medium
    ctrl.Rule(ml_prob['medium'] & keyword_freq['high'] & suspicious_sym['high'], spam_confidence['high']),
    ctrl.Rule(ml_prob['medium'] & keyword_freq['medium'], spam_confidence['medium']),
    ctrl.Rule(ml_prob['medium'] & keyword_freq['low'], spam_confidence['low']),
    
    # If ML is low
    ctrl.Rule(ml_prob['low'] & keyword_freq['high'] & suspicious_sym['high'], spam_confidence['medium']),
    ctrl.Rule(ml_prob['low'] & (keyword_freq['low'] | suspicious_sym['low']), spam_confidence['low']),
    
    # Message length modifiers (Spam tends to be short/medium)
    ctrl.Rule(msg_length['short'] & suspicious_sym['high'], spam_confidence['high']),
    ctrl.Rule(msg_length['long'] & ml_prob['low'], spam_confidence['low'])
]

spam_ctrl = ctrl.ControlSystem(rules)
spam_simulator = ctrl.ControlSystemSimulation(spam_ctrl)

def calculate_fuzzy_confidence(ml_prob_val, keyword_count, total_words, sym_count, length):
    freq = (keyword_count / total_words * 100) if total_words > 0 else 0
    
    # Cap values to universes
    ml_v = min(max(ml_prob_val * 100, 0), 100)
    freq_v = min(max(freq, 0), 50)
    sym_v = min(max(sym_count, 0), 20)
    len_v = min(max(length, 0), 1000)
    
    spam_simulator.input['ml_prob'] = ml_v
    spam_simulator.input['keyword_freq'] = freq_v
    spam_simulator.input['suspicious_sym'] = sym_v
    spam_simulator.input['msg_length'] = len_v
    
    try:
        spam_simulator.compute()
        conf = spam_simulator.output['spam_confidence']
        
        # Determine explanation
        explanation = "Fuzzy Logic evaluated the combined heuristic points:"
        if ml_v >= 70: explanation += " High ML probability."
        if freq_v >= 15: explanation += " High frequency of spam keywords."
        if sym_v >= 8: explanation += " Multiple suspicious symbols detected (!, $, %)."
        if len_v < 100 and sym_v >= 3: explanation += " Suspiciously short with symbols."
        if conf < 40:
            explanation = "Fuzzy Logic determined LOW spam confidence. Text lacks spam patterns."
        elif conf >= 75:
            explanation = "Fuzzy Logic determined HIGH spam confidence due to combined triggers."
        
        return {
            "confidence_score": round(conf, 2),
            "explanation": explanation,
            "metrics": {
                "ml_prob": round(ml_v, 2),
                "keyword_freq": round(freq_v, 2),
                "susp_symbols": sym_v,
                "msg_length": len_v
            }
        }
    except Exception as e:
        # Fallback if rule doesn't fire
        return {
            "confidence_score": round(ml_v, 2),
            "explanation": "Fuzzy mapping failed. Defaulting to ML probability.",
            "metrics": {}
        }
