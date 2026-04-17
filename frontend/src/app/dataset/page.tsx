"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, FileText, PieChart, Info, BarChart3 } from 'lucide-react';
import axios from 'axios';
import {
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend
} from 'recharts';

export default function DatasetInsights() {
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

    const { dataset } = metrics;

    const pieData = [
        { name: 'Spam', value: dataset.spam_count },
        { name: 'Ham', value: dataset.ham_count },
    ];

    const COLORS = ['#ef4444', '#10b981'];

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <Database className="text-indigo-400" />
                    Dataset Insights
                </h1>
                <p className="text-slate-400 mt-2">Analysis of the underlying Enron/SpamAssassin dataset used for model training.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Records', val: dataset.total_emails.toLocaleString(), icon: FileText, color: 'text-indigo-400' },
                    { label: 'Spam Records', val: dataset.spam_count.toLocaleString(), icon: Info, color: 'text-red-400' },
                    { label: 'Ham Records', val: dataset.ham_count.toLocaleString(), icon: Info, color: 'text-emerald-400' },
                    { label: 'Avg Length', val: `${dataset.avg_length} chars`, icon: BarChart3, color: 'text-blue-400' }
                ].map((stat, idx) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-lg"
                        >
                            <p className="text-sm font-medium text-slate-400 mb-2">{stat.label}</p>
                            <h3 className="text-3xl font-bold text-slate-100">{stat.val}</h3>
                            <Icon className={`absolute top-6 right-6 opacity-20 w-8 h-8 ${stat.color}`} />
                        </motion.div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Class Distribution Chart */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-xl"
                >
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <PieChart className="text-indigo-400" /> Class Distribution
                    </h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={120}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem' }}
                                    itemStyle={{ color: '#f8fafc' }}
                                />
                                <Legend />
                            </RechartsPieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Word Clouds */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-xl"
                >
                    <h2 className="text-xl font-bold mb-6">Corpus Word Clouds</h2>
                    <div className="space-y-4">
                        <div className="bg-white rounded-xl overflow-hidden shadow-inner relative">
                            <p className="text-center text-xs font-bold text-slate-800 pt-2 absolute">Spam Corpus</p>
                            <img src="http://localhost:8000/static/spam_wordcloud.png" alt="Spam Word Cloud" className="w-full h-auto object-cover" />
                        </div>
                        <div className="bg-white rounded-xl overflow-hidden shadow-inner relative">
                            <p className="text-center text-xs font-bold text-slate-800 pt-2 absolute">Ham Corpus</p>
                            <img src="http://localhost:8000/static/ham_wordcloud.png" alt="Ham Word Cloud" className="w-full h-auto object-cover" />
                        </div>
                    </div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-slate-800/80 p-6 rounded-2xl border border-indigo-500/30 shadow-xl"
            >
                <h3 className="text-indigo-400 font-bold mb-1">Note</h3>
                <p className="text-slate-300">
                    Precision is prioritized to minimize false positives, ensuring important emails are not classified as spam. Additionally, due to class imbalance, accuracy may be misleading.
                </p>
            </motion.div>
        </div>
    );
}
