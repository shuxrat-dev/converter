import { GoogleGenAI, Type } from "@google/genai";
import { AiSummary } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateDocumentSummary = async (textChunk: string): Promise<AiSummary> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please configure the environment.");
  }

  // We truncate the text chunk to avoid token limits if the doc is huge, 
  // taking a representative sample from the beginning.
  const sampleText = textChunk.slice(0, 15000); 

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are an expert linguist and document analyst. 
      Analyze the following Uzbek text (which has been converted from Cyrillic to Latin).
      
      Provide a concise summary of the document's content in English, extract key topics/keywords, and determine the general tone/sentiment.
      
      Text sample:
      "${sampleText}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A 2-3 sentence summary of the document content in English."
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 5 main keywords or topics found in the text."
            },
            sentiment: {
              type: Type.STRING,
              description: "The general tone of the document (e.g., Formal, Legal, Casual, Educational)."
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AiSummary;
    }
    
    throw new Error("No response generated from Gemini.");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      summary: "Could not generate summary due to an error.",
      keywords: [],
      sentiment: "Unknown"
    };
  }
};
