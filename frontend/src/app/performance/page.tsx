"use client";

import { motion } from 'framer-motion';
import { Activity, ShieldCheck, Target, Crosshair } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Performance() {
    const [metrics, setMetrics] = useState<any>(null);

    useEffect(() => {
        axios.get('http://localhost:8000/metrics').then(res => setMetrics(res.data)).catch(console.error);
    }, []);

    let testSpam = 0, testHam = 0, nbFp = 0, svmFp = 0;
    if (metrics && !metrics.message) {
        testSpam = metrics.dataset.spam_count * 0.2;
        const nbTp = metrics.models.naive_bayes.recall * testSpam;
        nbFp = metrics.models.naive_bayes.precision > 0 ? (nbTp / metrics.models.naive_bayes.precision) - nbTp : 0;
        const svmTp = metrics.models.svm.recall * testSpam;
        svmFp = metrics.models.svm.precision > 0 ? (svmTp / metrics.models.svm.precision) - svmTp : 0;
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <Activity className="text-indigo-400" />
                    Model Performance Statistics
                </h1>
                <p className="text-slate-400 mt-2">Evaluation metrics, confusion matrices, and ROC curves for Naive Bayes and Support Vector Machine models.</p>
            </header>

            {metrics && !metrics.message ? (
                <div className="space-y-12">
                    {/* NB Section */}
                    <section>
                        <h2 className="text-2xl font-bold border-b border-slate-700 pb-2 mb-6 text-blue-400">Multinomial Naive Bayes</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 mb-2">
                                    <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                        Precision (Primary Metric)
                                    </span>
                                </div>
                                {[
                                    { label: "Precision", val: metrics.models.naive_bayes.precision, color: "text-blue-400", icon: Crosshair },
                                    { label: "Recall", val: metrics.models.naive_bayes.recall, color: "text-indigo-400", icon: ShieldCheck },
                                    { label: "F1 Score", val: metrics.models.naive_bayes.f1, color: "text-purple-400", icon: Activity },
                                    { label: "Accuracy", val: metrics.models.naive_bayes.accuracy, color: "text-emerald-400", icon: Target }
                                ].map((stat, idx) => {
                                    const Icon = stat.icon;
                                    return (
                                        <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                                            className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-xl flex flex-col justify-center h-full relative overflow-hidden">
                                            <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                                            <h3 className={`text-4xl font-bold mt-2 ${stat.color}`}>{(stat.val * 100).toFixed(1)}<span className="text-lg">%</span></h3>
                                            <Icon className={`absolute bottom-4 right-4 opacity-10 w-16 h-16 ${stat.color}`} />
                                        </motion.div>
                                    )
                                })}
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-8 lg:mt-0">
                                <div className="flex flex-col gap-3">
                                    <div className="bg-red-500/20 border border-red-500/50 p-3 rounded-xl text-center shadow-lg">
                                        <p className="text-xs text-red-300 font-bold uppercase tracking-wider mb-1">False Positives (Critical Error)</p>
                                        <p className="text-3xl font-black text-red-400">{Math.round(nbFp)}</p>
                                    </div>
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl overflow-hidden shadow-xl" style={{ aspectRatio: '1/1' }}>
                                        <img src="http://localhost:8000/static/cm_nb.png" alt="NB Confusion Matrix" className="w-full h-full object-contain" />
                                    </motion.div>
                                    <div className="text-[10px] text-slate-400 text-center bg-slate-900/50 p-2 rounded-lg leading-tight">
                                        TP = Correct Spam | FP = Wrong Spam <br />
                                        FN = Missed Spam | TN = Correct Ham
                                    </div>
                                </div>
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl overflow-hidden shadow-xl" style={{ aspectRatio: '1/1' }}>
                                    <img src="http://localhost:8000/static/roc_nb.png" alt="NB ROC" className="w-full h-full object-contain" />
                                </motion.div>
                            </div>
                        </div>
                    </section>

                    {/* SVM Section */}
                    <section>
                        <h2 className="text-2xl font-bold border-b border-slate-700 pb-2 mb-6 text-indigo-400">Support Vector Machine (Linear Kernel)</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 mb-2">
                                    <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                        Precision (Primary Metric)
                                    </span>
                                </div>
                                {[
                                    { label: "Precision", val: metrics.models.svm.precision, color: "text-blue-400", icon: Crosshair },
                                    { label: "Recall", val: metrics.models.svm.recall, color: "text-indigo-400", icon: ShieldCheck },
                                    { label: "F1 Score", val: metrics.models.svm.f1, color: "text-purple-400", icon: Activity },
                                    { label: "Accuracy", val: metrics.models.svm.accuracy, color: "text-emerald-400", icon: Target }
                                ].map((stat, idx) => {
                                    const Icon = stat.icon;
                                    return (
                                        <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                                            className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-xl flex flex-col justify-center h-full relative overflow-hidden">
                                            <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                                            <h3 className={`text-4xl font-bold mt-2 ${stat.color}`}>{(stat.val * 100).toFixed(1)}<span className="text-lg">%</span></h3>
                                            <Icon className={`absolute bottom-4 right-4 opacity-10 w-16 h-16 ${stat.color}`} />
                                        </motion.div>
                                    )
                                })}
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-8 lg:mt-0">
                                <div className="flex flex-col gap-3">
                                    <div className="bg-red-500/20 border border-red-500/50 p-3 rounded-xl text-center shadow-lg">
                                        <p className="text-xs text-red-300 font-bold uppercase tracking-wider mb-1">False Positives (Critical Error)</p>
                                        <p className="text-3xl font-black text-red-400">{Math.round(svmFp)}</p>
                                    </div>
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl overflow-hidden shadow-xl" style={{ aspectRatio: '1/1' }}>
                                        <img src="http://localhost:8000/static/cm_svm.png" alt="SVM Confusion Matrix" className="w-full h-full object-contain" />
                                    </motion.div>
                                    <div className="text-[10px] text-slate-400 text-center bg-slate-900/50 p-2 rounded-lg leading-tight">
                                        TP = Correct Spam | FP = Wrong Spam <br />
                                        FN = Missed Spam | TN = Correct Ham
                                    </div>
                                </div>
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl overflow-hidden shadow-xl" style={{ aspectRatio: '1/1' }}>
                                    <img src="http://localhost:8000/static/roc_svm.png" alt="SVM ROC" className="w-full h-full object-contain" />
                                </motion.div>
                            </div>
                        </div>
                    </section>
                </div>
            ) : (
                <div className="h-64 flex items-center justify-center">
                    <span className="text-slate-500 animate-pulse font-medium">Loading API metrics... Please run train_models.py</span>
                </div>
            )}
        </div>
    );
}
