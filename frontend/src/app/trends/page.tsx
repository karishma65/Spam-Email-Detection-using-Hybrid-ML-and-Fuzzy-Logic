"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart as LineChartIcon, TrendingUp, AlertOctagon, Activity } from 'lucide-react';
import axios from 'axios';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

// Synthetic trend data based on common dataset patterns for the demo
const timelineData = [
    { month: 'Jan', spam: 1200, ham: 1800 },
    { month: 'Feb', spam: 1400, ham: 1750 },
    { month: 'Mar', spam: 1800, ham: 1600 },
    { month: 'Apr', spam: 2100, ham: 1700 },
    { month: 'May', spam: 2400, ham: 1650 },
    { month: 'Jun', spam: 3100, ham: 1500 },
    { month: 'Jul', spam: 3500, ham: 1400 },
    { month: 'Aug', spam: 4000, ham: 1300 },
];

export default function SpamTrends() {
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

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <TrendingUp className="text-indigo-400" />
                    Spam Trends & Analytics
                </h1>
                <p className="text-slate-400 mt-2">Historical patterns and classification volumes distributed over time.</p>
            </header>

            <div className="grid grid-cols-1 gap-6 mb-8 max-w-sm">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-lg flex items-center gap-4">
                    <div className="p-4 bg-emerald-500/20 text-emerald-400 rounded-xl"><LineChartIcon size={32} /></div>
                    <div>
                        <p className="text-sm font-medium text-slate-400">Detection Consistency</p>
                        <h3 className="text-2xl font-bold text-slate-100">{(metrics.models.svm.accuracy * 100).toFixed(1)}%</h3>
                    </div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 shadow-xl"
            >
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    Spam vs Ham Trend (Simulated)
                </h2>
                <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={timelineData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorSpam" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorHam" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="month" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                            />
                            <Area type="monotone" dataKey="spam" stroke="#ef4444" fillOpacity={1} fill="url(#colorSpam)" />
                            <Area type="monotone" dataKey="ham" stroke="#10b981" fillOpacity={1} fill="url(#colorHam)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="mt-6 space-y-4">
                    <div className="bg-slate-900/50 border border-slate-700/50 p-4 rounded-xl">
                        <h3 className="text-slate-400 font-bold mb-1">Note</h3>
                        <p className="text-slate-300">This graph represents simulated trends and is not actual time-based dataset data.</p>
                    </div>
                    <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl">
                        <h3 className="text-indigo-400 font-bold mb-1">Insight</h3>
                        <p className="text-slate-300">The trend illustrates how increasing spam volume impacts classification and highlights the importance of precision.</p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
