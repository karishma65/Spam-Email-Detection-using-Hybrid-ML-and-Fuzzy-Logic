"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Send, Activity, ShieldAlert, ShieldCheck, Cpu } from 'lucide-react';
import axios from 'axios';

export default function Analyzer() {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const analyzeEmail = async () => {
        if (!text.trim()) return;
        setLoading(true);
        setResult(null);
        try {
            const res = await axios.post('http://localhost:8000/analyze', { text });
            setResult(res.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <Mail className="text-indigo-400" />
                    Email Analyzer API
                </h1>
                <p className="text-slate-400 mt-2">Paste any email content here to evaluate spam probability using our hybrid models.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/50 shadow-xl"
                >
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Send className="text-blue-400" /> Input Message
                    </h2>
                    <textarea
                        className="w-full h-64 bg-slate-900/50 text-slate-100 p-4 rounded-xl border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none resize-none"
                        placeholder="Paste the email content to analyze..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                    <button
                        onClick={analyzeEmail}
                        disabled={loading || !text.trim()}
                        className="mt-4 w-full bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                        ) : (
                            <><Activity size={20} /> Analyze Content</>
                        )}
                    </button>
                </motion.div>

                <AnimatePresence>
                    {result && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="space-y-6"
                        >
                            {/* Result Summary */}
                            <div className={`p-8 rounded-2xl border flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden
                ${result.is_spam
                                    ? 'bg-red-950/40 border-red-500/50 text-red-100'
                                    : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100'}`}
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-[0.03] blur-2xl rounded-full translate-x-1/2 -translate-y-1/2" />

                                {result.is_spam ? (
                                    <ShieldAlert size={64} className="text-red-500 mb-4 drop-shadow-lg" />
                                ) : (
                                    <ShieldCheck size={64} className="text-emerald-500 mb-4 drop-shadow-lg" />
                                )}

                                <h2 className="text-3xl font-black tracking-wider uppercase">
                                    {result.prediction}
                                </h2>
                                <div className="mt-4 flex items-center justify-center gap-4 text-sm font-medium">
                                    <span className="flex flex-col">
                                        <span className="opacity-70">CONFIDENCE</span>
                                        <span className="text-xl">{((result.probabilities.Naive_Bayes + result.probabilities.SVM) / 2).toFixed(1)}%</span>
                                    </span>
                                </div>
                            </div>

                            {/* Models and Fuzzy Explanation */}
                            <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/50 shadow-xl space-y-6">
                                <h3 className="text-lg font-bold flex items-center gap-2 border-b border-slate-700 pb-2">
                                    <Cpu className="text-indigo-400" />
                                    Hybrid Intelligence Layer
                                </h3>

                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm font-medium text-slate-400 mb-1">Naive Bayes Probability</p>
                                        <div className="flex items-center gap-4">
                                            <div className="flex-1 bg-slate-900 rounded-full h-3 border border-slate-700 overflow-hidden">
                                                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${result.probabilities.Naive_Bayes}%` }} />
                                            </div>
                                            <span className="w-12 text-right text-sm">{result.probabilities.Naive_Bayes}%</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-400 mb-1">SVM Probability</p>
                                        <div className="flex items-center gap-4">
                                            <div className="flex-1 bg-slate-900 rounded-full h-3 border border-slate-700 overflow-hidden">
                                                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${result.probabilities.SVM}%` }} />
                                            </div>
                                            <span className="w-12 text-right text-sm">{result.probabilities.SVM}%</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/50 space-y-3">
                                    <h4 className="text-sm font-bold text-slate-300 border-b border-slate-700/50 pb-1">AI Decision Explainability</h4>
                                    
                                    <div className="text-xs text-slate-400 space-y-2">
                                        <p><strong className="text-indigo-400">Model Agreement:</strong> The models {((result.probabilities.Naive_Bayes >= 50 && result.probabilities.SVM >= 50) || (result.probabilities.Naive_Bayes < 50 && result.probabilities.SVM < 50)) ? "AGREE" : "DISAGREE"} on the classification. This produces a {Math.abs(((result.probabilities.Naive_Bayes + result.probabilities.SVM) / 2) - 50) > 25 ? "strong" : "conflicting/borderline"} probability signal.</p>
                                        
                                        <p><strong className="text-blue-400">Fuzzy Logic & Final Decision:</strong> While Naive Bayes and SVM output initial probabilities based on general language patterns, the Fuzzy Logic layer analyzes the combined probabilities alongside heuristics (like message length and suspicious formatting) to resolve ambiguity and generate the final output. "{result.fuzzy_explanation}"</p>
                                        
                                        <p><strong className="text-emerald-400">Precision Note:</strong> In evaluating borderline cases, the system is tuned to prioritize Precision. It requires high confidence to classify an email as Spam to avoid the critical error of filtering out legitimate (Ham) communication (False Positives).</p>
                                        
                                        <p><strong className="text-purple-400">General Reasoning:</strong> The prediction relies on evaluating structural anomalies, frequency of specific indicators, and learned patterns from the dataset, rather than single keywords, ensuring dynamic adaptability.</p>
                                    </div>
                                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500 border-t border-slate-700/50 pt-2">
                                        <p>Keyword Freq: <span className="text-slate-300">{result.heuristics.keyword_freq.toFixed(1)}%</span></p>
                                        <p>Suspicious Symbols: <span className="text-slate-300">{result.heuristics.susp_symbols}</span></p>
                                        <p>Length: <span className="text-slate-300">{result.heuristics.msg_length} chars</span></p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
