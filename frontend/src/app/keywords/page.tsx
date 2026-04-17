"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Key, Target, ShieldCheck, Zap } from 'lucide-react';
import axios from 'axios';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

export default function KeywordIntel() {
    const [metrics, setMetrics] = useState<any>(null);

    useEffect(() => {
        axios.get('http://localhost:8000/metrics').then(res => setMetrics(res.data)).catch(console.error);
    }, []);

    if (!metrics || metrics.message) {
        return (
            <div className="h-64 flex items-center justify-center">
                <span className="text-slate-500 animate-pulse font-medium">Loading API metrics... Please run train_models.py</span>
            </div>
        );
    }

    const { top_spam_features, top_ham_features } = metrics;

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <Key className="text-indigo-400" />
                    Keyword Intelligence
                </h1>
                <p className="text-slate-400 mt-2">Discover the most influential vocabulary driving the SVM classification algorithm.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Spam Features */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-slate-800/80 p-6 rounded-2xl border border-red-500/30 shadow-xl overflow-hidden relative"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Target size={120} />
                    </div>
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-red-400">
                        <Zap /> Top Spam Indicators (Positive Weights)
                    </h2>
                    <div className="h-96">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={top_spam_features.slice(0, 15)}
                                layout="vertical"
                                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                <XAxis type="number" stroke="#94a3b8" />
                                <YAxis dataKey="word" type="category" stroke="#e2e8f0" fontWeight="bold" width={100} />
                                <Tooltip
                                    cursor={{ fill: '#1e293b' }}
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                                />
                                <Bar dataKey="weight" fill="#ef4444" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Ham Features */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-slate-800/80 p-6 rounded-2xl border border-emerald-500/30 shadow-xl overflow-hidden relative"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <ShieldCheck size={120} />
                    </div>
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-emerald-400">
                        <ShieldCheck /> Top Ham Indicators (Negative Weights)
                    </h2>
                    <div className="h-96">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={top_ham_features}
                                layout="vertical"
                                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                <XAxis type="number" stroke="#94a3b8" />
                                <YAxis dataKey="word" type="category" stroke="#e2e8f0" width={100} />
                                <Tooltip
                                    cursor={{ fill: '#1e293b' }}
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                                />
                                <Bar dataKey="weight" fill="#10b981" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700/50 shadow-xl space-y-4 text-slate-300"
            >
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl">
                    <h3 className="text-indigo-400 font-bold mb-1">Insight</h3>
                    <p>Words with higher positive weights contribute more to spam classification, while negative weights indicate legitimate emails.</p>
                </div>
                <div className="bg-slate-900/50 border border-slate-700/50 p-4 rounded-xl">
                    <h3 className="text-slate-400 font-bold mb-1">Note</h3>
                    <p>Positive weights increase spam likelihood, while negative weights indicate non-spam.</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                    <h3 className="text-blue-400 font-bold mb-1">Reason</h3>
                    <p>The SVM model assigns weights to each word feature, determining their influence on classification.</p>
                </div>
            </motion.div>
        </div>
    );
}
