"use client"

import React, { useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
    Brain, TrendingUp, AlertTriangle, Lightbulb, ArrowRight,
    BarChart3, PieChart as PieIcon, LineChart as LineIcon, FileSpreadsheet, Sparkles
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { AnalysisResult } from '@/lib/ai-service';
import { cn } from '@/lib/utils';

interface DashboardProps {
    data: any[];
    fileName: string;
    analysis: AnalysisResult | null;
    isAnalyzing: boolean;
    onReset: () => void;
}

// Updated "Premium Modern" Palette
const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#06b6d4', '#10b981'];

export function Dashboard({ data, fileName, analysis, isAnalyzing, onReset }: DashboardProps) {

    // Helper to prepare data for charts
    const chartData = useMemo(() => {
        if (!data || data.length === 0) return { numericCols: [], categoricalCols: [] };

        const firstRow = data[0];
        const numericCols = Object.keys(firstRow).filter(k => typeof firstRow[k] === 'number');
        const categoricalCols = Object.keys(firstRow).filter(k => typeof firstRow[k] === 'string');

        return { numericCols, categoricalCols };
    }, [data]);

    const { numericCols, categoricalCols } = chartData;

    const mainMetric = numericCols[0] || '';
    const secondaryMetric = numericCols[1] || numericCols[0] || '';
    const categoryAxis = categoricalCols[0] || 'index';

    const plotData = useMemo(() => {
        let processed = data;
        if (categoryAxis === 'index') {
            processed = data.map((d, i) => ({ ...d, index: i + 1 }));
        }
        return processed.slice(0, 20); // visual sample
    }, [data, categoryAxis]);

    const pieData = useMemo(() => {
        if (!categoricalCols[0]) return [];
        const counts: Record<string, number> = {};
        data.forEach(row => {
            const val = row[categoricalCols[0]] as string;
            counts[val] = (counts[val] || 0) + 1;
        });
        return Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
    }, [data, categoricalCols]);


    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Analysis Dashboard</h2>
                    <p className="text-slate-500 mt-1 flex items-center gap-2 text-sm font-medium">
                        <span className="p-1 rounded bg-slate-100 text-slate-600"><FileSpreadsheet className="h-4 w-4" /></span>
                        <span className="font-semibold text-slate-700">{fileName}</span>
                        <span className="text-slate-300">|</span>
                        {data.length} Rows
                        <span className="text-slate-300">|</span>
                        {Object.keys(data[0] || {}).length} Columns
                    </p>
                </div>
                <button
                    onClick={onReset}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                >
                    Upload New File
                </button>
            </div>

            {/* AI Insights Hero Section */}
            <div className="relative group p-0.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-xl shadow-indigo-100">
                <Card className="border-0 shadow-none rounded-xl overflow-hidden bg-white/95 backdrop-blur-sm">
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20"></div>
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20 text-white animate-pulse">
                                <Brain className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-slate-900">AI Executive Summary</h3>
                                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Powered by LLM Analytics</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        {isAnalyzing ? (
                            <div className="flex flex-col items-center justify-center py-12 space-y-6">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-indigo-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
                                    <Brain className="h-16 w-16 text-indigo-600 animate-bounce relative z-10" />
                                </div>
                                <div className="text-center space-y-2">
                                    <h3 className="text-xl font-semibold text-slate-800">Analyzing patterns...</h3>
                                    <p className="text-slate-500 max-w-sm mx-auto">Our AI is reading your data, detecting anomalies, and generating strategic insights.</p>
                                </div>
                            </div>
                        ) : analysis ? (
                            <div className="space-y-8">
                                <p className="text-xl text-slate-700 leading-relaxed font-medium border-l-4 border-indigo-500 pl-6 py-2 bg-indigo-50/30 rounded-r-lg">
                                    {analysis.summary}
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {analysis.trends.slice(0, 3).map((trend, i) => (
                                        <div key={i} className="group hover:-translate-y-1 transition-transform duration-300">
                                            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-100 h-full flex flex-col relative overflow-hidden">
                                                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
                                                <div className="flex items-center gap-2 mb-3">
                                                    <div className="bg-indigo-100 p-1.5 rounded-md text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                                        <TrendingUp className="h-4 w-4" />
                                                    </div>
                                                    <span className="font-bold text-slate-800">{trend.title}</span>
                                                </div>
                                                <p className="text-sm text-slate-600 leading-relaxed">{trend.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </CardContent>
                </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Metric 1 - Bar Chart */}
                {mainMetric && (
                    <Card className="border-0 shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-white rounded-2xl overflow-hidden">
                        <CardHeader className="border-b border-slate-50 bg-slate-50/50">
                            <CardTitle className="flex items-center gap-3 text-lg font-bold text-slate-800">
                                <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><BarChart3 className="h-5 w-5" /></div>
                                {mainMetric} Analysis
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="h-[320px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={plotData}>
                                        <defs>
                                            <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0.8} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis
                                            dataKey={categoryAxis}
                                            tick={{ fontSize: 12, fill: '#64748B' }}
                                            axisLine={false}
                                            tickLine={false}
                                            dy={10}
                                        />
                                        <YAxis
                                            tick={{ fontSize: 12, fill: '#64748B' }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            cursor={{ fill: '#f8fafc' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                                        />
                                        <Bar dataKey={mainMetric} fill="url(#colorBar)" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Metric 1 vs 2 - Line Chart */}
                {secondaryMetric && (
                    <Card className="border-0 shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-white rounded-2xl overflow-hidden">
                        <CardHeader className="border-b border-slate-50 bg-slate-50/50">
                            <CardTitle className="flex items-center gap-3 text-lg font-bold text-slate-800">
                                <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600"><LineIcon className="h-5 w-5" /></div>
                                {secondaryMetric} Trend
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="h-[320px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={plotData}>
                                        <defs>
                                            <linearGradient id="colorLine" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey={categoryAxis} hide />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }} />
                                        <Line type="monotone" dataKey={secondaryMetric} stroke="#10b981" strokeWidth={4} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2, fill: '#10b981' }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Distribution - Pie Chart */}
                {pieData.length > 0 && (
                    <Card className="lg:col-span-1 border-0 shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-white rounded-2xl overflow-hidden">
                        <CardHeader className="border-b border-slate-50 bg-slate-50/50">
                            <CardTitle className="flex items-center gap-3 text-lg font-bold text-slate-800">
                                <div className="bg-pink-100 p-2 rounded-lg text-pink-600"><PieIcon className="h-5 w-5" /></div>
                                Distribution: {categoricalCols[0]}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="h-[320px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={80}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }} />
                                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Detailed Insights */}
                {analysis && !isAnalyzing && (
                    <Card className="lg:col-span-1 border-0 shadow-lg shadow-slate-200/50 hover:shadow-xl transition-shadow bg-gradient-to-br from-slate-50 to-white rounded-2xl overflow-hidden">
                        <CardHeader className="border-b border-slate-100">
                            <CardTitle className="flex items-center gap-3 text-lg font-bold text-slate-800">
                                <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><Lightbulb className="h-5 w-5" /></div>
                                Strategic Recommendations
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-6">
                            {analysis.recommendations.map((rec, i) => (
                                <div key={i} className="flex gap-4 items-start p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-amber-200 transition-colors">
                                    <div className="mt-1 bg-amber-50 p-1.5 rounded-full text-amber-600 shrink-0">
                                        <ArrowRight className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm mb-1">{rec.action}</h4>
                                        <p className="text-sm text-slate-500 leading-snug">{rec.impact}</p>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

            </div>

            {/* Predictions Footer */}
            {analysis && !isAnalyzing && (
                <div className="mt-12 bg-slate-900 rounded-3xl p-8 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600 rounded-full blur-3xl opacity-50"></div>

                    <div className="relative z-10 text-white max-w-4xl mx-auto">
                        <h3 className="text-2xl font-bold mb-8 flex items-center justify-center gap-3">
                            <Sparkles className="h-6 w-6 text-yellow-300" />
                            Projected Future Outlook
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {analysis.predictions.map((pred, i) => (
                                <div key={i} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:bg-white/15 transition-colors text-left">
                                    <p className="text-indigo-300 text-xs font-bold uppercase tracking-widest mb-3">{pred.timeframe}</p>
                                    <p className="font-medium text-lg leading-relaxed text-slate-100">{pred.text}</p>
                                </div>
                            ))}
                        </div>
                        <p className="mt-8 text-slate-400 text-xs tracking-wider uppercase">
                            Confidence: {(analysis.confidenceScore * 100).toFixed(0)}% • AI-Generated Analysis
                        </p>
                    </div>
                </div>
            )}

        </div>
    );
}
