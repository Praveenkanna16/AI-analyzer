import React, { useState, useCallback } from 'react';
import Papa from 'papaparse';
import { Upload, FileType, AlertCircle, CheckCircle2, BarChart4 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FileUploadProps {
    onDataLoaded: (data: any[], fileName: string) => void;
}

export function FileUpload({ onDataLoaded }: FileUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleFile = (file: File) => {
        setIsLoading(true);
        setError(null);

        if (file.type !== "text/csv" && !file.name.endsWith('.csv') && file.type !== "application/json") {
            setError("Please upload a valid CSV or JSON file.");
            setIsLoading(false);
            return;
        }

        if (file.name.endsWith('.json') || file.type === "application/json") {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const json = JSON.parse(e.target?.result as string);
                    if (Array.isArray(json)) {
                        onDataLoaded(json, file.name);
                    } else {
                        setError("JSON must be an array of objects.");
                    }
                } catch (err) {
                    setError("Invalid JSON format.");
                } finally {
                    setIsLoading(false);
                }
            };
            reader.readAsText(file);
        } else {
            // CSV
            Papa.parse(file, {
                header: true,
                dynamicTyping: true,
                skipEmptyLines: true,
                complete: (results) => {
                    if (results.errors.length > 0) {
                        setError(`Error parsing CSV: ${results.errors[0].message}`);
                    } else {
                        onDataLoaded(results.data, file.name);
                    }
                    setIsLoading(false);
                },
                error: (error) => {
                    setError(`CSV Error: ${error.message}`);
                    setIsLoading(false);
                }
            });
        }
    };

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, []);

    const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    };

    return (
        <div className="w-full max-w-xl mx-auto perspective-[1000px]">
            <div className={cn(
                "relative group transition-all duration-500 transform-gpu",
                isDragging ? "scale-[1.02] rotate-x-2" : "hover:scale-[1.01]"
            )}>
                {/* Glow Effect */}
                <div className={cn(
                    "absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-[1.25rem] opacity-75 blur transition-opacity duration-500",
                    isDragging ? "opacity-100" : "opacity-30 group-hover:opacity-70"
                )}></div>

                <Card
                    className={cn(
                        "relative p-10 border-0 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl flex flex-col items-center justify-center min-h-[340px] text-center overflow-hidden",
                        isLoading ? "opacity-90 pointer-events-none" : ""
                    )}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                >
                    {/* Dashed Border Overlay */}
                    <div className={cn(
                        "absolute inset-4 rounded-xl border-2 border-dashed transition-colors duration-300 pointer-events-none",
                        isDragging ? "border-indigo-500 bg-indigo-50/10" : "border-slate-200 group-hover:border-indigo-200"
                    )}></div>

                    <div className={cn(
                        "mb-8 rounded-2xl p-5 transition-all duration-300 group-hover:scale-110",
                        isDragging ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30" : "bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 group-hover:text-indigo-600"
                    )}>
                        {isLoading ? (
                            <div className="animate-spin h-10 w-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full"></div>
                        ) : (
                            <Upload className="h-10 w-10" />
                        )}
                    </div>

                    <h3 className="text-2xl font-bold text-slate-800 mb-3 tracking-tight">
                        {isLoading ? "Analyzing Data..." : "Upload your dataset"}
                    </h3>
                    <p className="text-slate-500 mb-10 max-w-sm leading-relaxed">
                        Drag & drop your CSV or JSON file here<br /> to instantly unlock AI-powered insights.
                    </p>

                    <div className="relative z-10">
                        <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            accept=".csv,.json"
                            onChange={onInputChange}
                        />
                        <Button
                            onClick={() => document.getElementById('file-upload')?.click()}
                            size="lg"
                            className="rounded-full px-10 py-6 text-base font-semibold shadow-xl shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 transition-all bg-gradient-to-r from-indigo-600 to-purple-600 border-0"
                        >
                            {isLoading ? "Processing..." : "Browse Files"}
                        </Button>
                    </div>

                    {error && (
                        <div className="mt-8 flex items-center text-red-600 text-sm bg-red-50 border border-red-100 px-4 py-3 rounded-xl animate-in fade-in slide-in-from-bottom-2">
                            <AlertCircle className="h-4 w-4 mr-2 shrink-0" />
                            {error}
                        </div>
                    )}
                </Card>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center px-4">
                {[
                    { icon: FileType, title: "Structured Data", desc: "Supports CSV & JSON" },
                    { icon: BarChart4, title: "Instant Charts", desc: "Auto-generated Visuals" },
                    { icon: CheckCircle2, title: "AI Analysis", desc: "Strategic Insights" },
                ].map((item, i) => (
                    <div key={i} className="group p-5 rounded-2xl bg-white/50 border border-slate-200/50 hover:bg-white hover:border-indigo-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                        <div className="inline-flex p-3 rounded-lg bg-indigo-50 text-indigo-600 mb-3 group-hover:scale-110 transition-transform">
                            <item.icon className="h-5 w-5" />
                        </div>
                        <h4 className="font-bold text-slate-800 mb-1">{item.title}</h4>
                        <p className="text-sm text-slate-500">{item.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
