"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Activity, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:8000/metrics')
      .then(res => {
        if (!res.data.message) {
          setMetrics(res.data);
        }
      })
      .catch(err => console.error("Error fetching metrics", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
          <h2 className="text-xl font-bold mb-2">Metrics Not Available</h2>
          <p className="text-slate-400">Please run the model training pipeline to generate datasets.</p>
        </div>
      </div>
    );
  }

  const { dataset, models } = metrics;
  const avgAccuracy = ((models.naive_bayes.accuracy + models.svm.accuracy) / 2 * 100).toFixed(1);

  const stats = [
    { name: 'Total Emails', value: dataset.total_emails.toLocaleString(), icon: Mail, color: 'text-blue-400' },
    { name: 'Spam Rate', value: `${dataset.spam_percentage}%`, icon: AlertTriangle, color: 'text-red-400' },
    { name: 'Ham Rate', value: `${dataset.ham_percentage}%`, icon: ShieldCheck, color: 'text-emerald-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Platform Dashboard</h1>
        <p className="text-slate-400">Overview of the spam detection engine and dataset metrics.</p>
      </header>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-slate-800/80 backdrop-blur-sm p-6 rounded-2xl border border-slate-700/50 hover:border-slate-600 transition-colors shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400 mb-1">{stat.name}</p>
                  <p className="text-3xl font-bold text-slate-100">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-slate-900/50 ${stat.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Precision & False Positive Rate */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-800/80 backdrop-blur-sm p-6 rounded-2xl border border-slate-700/50"
        >
          <div className="mb-6">
            <span className="bg-indigo-500/20 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3 inline-block">
              Precision (Primary Metric)
            </span>
            <h2 className="text-xl font-bold flex items-center gap-2 mt-2">
              <Activity className="text-indigo-400" /> Precision & False Positive Rate
            </h2>
          </div>
          <div className="space-y-6">
            {['naive_bayes', 'svm'].map((modelKey) => {
              const model = models[modelKey];
              const name = modelKey === 'naive_bayes' ? 'Naive Bayes' : 'Support Vector Machine';

              // Estimate test set counts to dynamically calculate FPR
              const testSpam = dataset.spam_count * 0.2;
              const testHam = dataset.ham_count * 0.2;
              const tp = model.recall * testSpam;
              // Add a tiny epsilon to prevent division by zero gracefully
              const fp = model.precision > 0 ? (tp / model.precision) - tp : 0;
              const fpr = testHam > 0 ? (fp / testHam) * 100 : 0;

              return (
                <div key={modelKey} className="space-y-3 bg-slate-900/40 p-4 rounded-xl border border-slate-700/30">
                  <h3 className="font-bold text-slate-200">{name}</h3>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <p className="text-xs text-slate-400 uppercase font-semibold">Precision</p>
                      <p className="text-lg font-bold text-emerald-400">{(model.precision * 100).toFixed(2)}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 uppercase font-semibold">False Positive Rate (FPR)</p>
                      <p className="text-lg font-bold text-red-400">{fpr.toFixed(2)}%</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* System Status */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-slate-800/80 backdrop-blur-sm p-6 rounded-2xl border border-slate-700/50"
        >
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <ShieldCheck className="text-emerald-400" /> System Architecture
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700/30">
              <CheckCircle2 className="text-emerald-400" size={24} />
              <div>
                <h3 className="font-bold text-slate-200">Enron / SpamAssassin Dataset</h3>
                <p className="text-xs text-slate-400 mt-1">Data pipeline active and processed {dataset.total_emails} records</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700/30">
              <CheckCircle2 className="text-emerald-400" size={24} />
              <div>
                <h3 className="font-bold text-slate-200">TF-IDF Vectorization Engine</h3>
                <p className="text-xs text-slate-400 mt-1">3000 max features extracted cleanly</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700/30">
              <CheckCircle2 className="text-emerald-400" size={24} />
              <div>
                <h3 className="font-bold text-slate-200">Scikit-Fuzzy Engine</h3>
                <p className="text-xs text-slate-400 mt-1">Hybrid logic layer primed and active</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
