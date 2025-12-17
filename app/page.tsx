"use client"

import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Dashboard } from '@/components/Dashboard';
import { analyzeDataset, AnalysisResult } from '@/lib/ai-service';

export default function Home() {
  const [data, setData] = useState<any[] | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleDataLoaded = async (loadedData: any[], name: string) => {
    setData(loadedData);
    setFileName(name);
    setIsAnalyzing(true);

    try {
      const result = await analyzeDataset(loadedData);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setData(null);
    setFileName("");
    setAnalysis(null);
    setIsAnalyzing(false);
  };

  return (
    <main className="min-h-screen relative overflow-hidden bg-slate-50 selection:bg-indigo-500/30">

      {/* Background Gradients */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />

      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 w-full border-b border-slate-200/50 bg-white/60 backdrop-blur-md supports-[backdrop-filter]:bg-white/30">
        <div className="container mx-auto flex h-16 items-center px-4 justify-between">
          <div className="flex gap-2 items-center font-bold text-xl tracking-tight text-slate-800">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M12 2v4" /><path d="m16.2 7.8 2.9-2.9" /><path d="M18 12h4" /><path d="m16.2 16.2 2.9 2.9" /><path d="M12 18v4" /><path d="m7.8 16.2-2.9 2.9" /><path d="M6 12H2" /><path d="m7.8 7.8-2.9-2.9" /><circle cx="12" cy="12" r="3" /></svg>
            </div>
            InsightAI
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Features</span>
            <span className="hover:text-indigo-600 cursor-pointer transition-colors">Documentation</span>
            <button className="px-4 py-2 rounded-full bg-slate-900 text-white hover:bg-slate-800 transition-colors text-xs font-semibold">Get Started</button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12 relative z-10">
        {!data ? (
          <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in zoom-in duration-700 slide-in-from-bottom-4">
            <div className="text-center mb-12 max-w-3xl mx-auto">
              <div className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer mb-6">
                <span className="flex h-2 w-2 rounded-full bg-indigo-600 mr-2 animate-pulse"></span>
                New: AI-Powered Predictive Analytics
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
                Turn Data into <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Actionable Intelligence</span>
              </h1>
              <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
                Upload your structured data and let our advanced AI analyst visualizes trends, detects anomalies, and drafts strategic roadmaps in seconds.
              </p>

            </div>
            <FileUpload onDataLoaded={handleDataLoaded} />
          </div>
        ) : (
          <Dashboard
            data={data}
            fileName={fileName}
            analysis={analysis}
            isAnalyzing={isAnalyzing}
            onReset={handleReset}
          />
        )}
      </div>
    </main>
  );
}
