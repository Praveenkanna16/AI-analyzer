import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { data } = await req.json();

    if (!data || !Array.isArray(data)) {
      return NextResponse.json({ error: "Invalid data format" }, { status: 400 });
    }

    // Limit context window: Take simplified slice of data (first 50 rows) to avoid hitting token limits on large CSVs
    const dataSample = data.slice(0, 50);
    const dataString = JSON.stringify(dataSample);
    const columns = Object.keys(data[0] || {}).join(", ");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API Key not configured" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `
      You are a Senior Data Analyst AI. I will provide you with a regular dataset in JSON format.
      
      DATA CONTEXT:
      Columns: ${columns}
      Total Rows: ${data.length}
      Sample Data (First 50 rows): ${dataString}

      YOUR TASK:
      Analyze this data and return a JSON object with strategic business insights.
      You MUST return ONLY valid JSON. No markdown formatting, no code blocks, just the JSON string.
      
      REQUIRED JSON STRUCTURE:
      {
        "summary": "A professional executive summary of the data performance (2-3 sentences)",
        "trends": [
          { "title": "Trend Title", "description": "Brief explanation of the trend pattern" },
          { "title": "Another Trend", "description": "Brief explanation" }
        ],
        "recommendations": [
          { "action": "Specific Actionable Advice", "impact": "Expected Business Impact" },
          { "action": "Another Recommendation", "impact": "Expected Impact" },
          { "action": "Third Recommendation", "impact": "Expected Impact" }
        ],
        "predictions": [
          { "timeframe": "Short Term (Next Month)", "text": "Prediction based on data" },
          { "timeframe": "Long Term (End of Year)", "text": "Prediction based on data" }
        ],
        "confidenceScore": 0.85 (number between 0.1 and 1.0)
      }

      Do not hallunicate columns that don't exist. Base your analysis on specific values visible in the sample.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean up if Gemini returns markdown code blocks
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();

    const analysis = JSON.parse(cleanedText);

    return NextResponse.json(analysis);

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({
      error: error.message || "Unknown API Error",
      details: JSON.stringify(error)
    }, { status: 500 });
  }
}
