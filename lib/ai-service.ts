export interface AnalysisResult {
    summary: string;
    trends: { title: string; description: string }[];
    recommendations: { action: string; impact: string }[];
    predictions: { timeframe: string; text: string }[];
    confidenceScore: number;
}

export async function analyzeDataset(data: any[]): Promise<AnalysisResult> {
    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Analysis failed: ${response.statusText}`);
        }

        const result = await response.json();
        return result;

    } catch (error) {
        console.error("Analysis Service Error:", error);
        // Fallback if API fails (optional, good for demos)
        return {
            summary: "We encountered an issue connecting to the AI brain. Please check your API configuration.",
            trends: [],
            recommendations: [],
            predictions: [],
            confidenceScore: 0
        };
    }
}
