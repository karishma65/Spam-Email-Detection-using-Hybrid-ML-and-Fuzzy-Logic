"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    MailSearch,
    Activity,
    Key,
    Database,
    LineChart
} from 'lucide-react';

const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Email Analyzer', path: '/analyzer', icon: MailSearch },
    { name: 'Model Performance', path: '/performance', icon: Activity },
    { name: 'Keyword Intel', path: '/keywords', icon: Key },
    { name: 'Dataset Insights', path: '/dataset', icon: Database },
    { name: 'Spam Trends', path: '/trends', icon: LineChart },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="w-64 h-full bg-slate-900 border-r border-slate-800 flex flex-col pt-6 pb-4">
            <div className="px-6 mb-8">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent flex justify-center items-center gap-2">
                    <MailSearch className="text-blue-400" />
                    SpamAnalytics
                </h1>
                <p className="text-xs text-slate-500 mt-1 text-center">Hybrid ML & Fuzzy Logic</p>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.path;
                    const Icon = item.icon;

                    return (
                        <Link key={item.path} href={item.path} className="block relative">
                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active"
                                    className="absolute inset-0 bg-indigo-600/20 rounded-lg border border-indigo-500/30"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <div
                                className={`relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-indigo-300' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                                    }`}
                            >
                                <Icon size={18} />
                                {item.name}
                            </div>
                        </Link>
                    );
                })}
            </nav>

            <div className="px-6 mt-auto">
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 text-xs text-slate-400 text-center">
                    <p>System Online</p>
                    <div className="flex justify-center items-center gap-2 mt-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        Models Active
                    </div>
                </div>
            </div>
        </div>
    );
}
