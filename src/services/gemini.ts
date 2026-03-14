import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface MathSolution {
  problem: string;
  solution: string;
  steps: { title: string; content: string }[];
  finalAnswer: string;
}

export async function solveMathProblem(problem: string, imageBase64?: string): Promise<MathSolution> {
  const model = ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: imageBase64 
      ? [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBase64,
            },
          },
          { text: `Solve this math problem. Provide a step-by-step explanation. Return the response in JSON format with the following structure: { "problem": "original problem description", "solution": "overall summary", "steps": [{ "title": "Step 1", "content": "explanation" }], "finalAnswer": "the final result" }` }
        ]
      : `Solve this math problem: "${problem}". Provide a step-by-step explanation. Return the response in JSON format with the following structure: { "problem": "original problem description", "solution": "overall summary", "steps": [{ "title": "Step 1", "content": "explanation" }], "finalAnswer": "the final result" }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          problem: { type: Type.STRING },
          solution: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING }
              },
              required: ["title", "content"]
            }
          },
          finalAnswer: { type: Type.STRING }
        },
        required: ["problem", "solution", "steps", "finalAnswer"]
      }
    }
  });

  const response = await model;
  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as MathSolution;
}
