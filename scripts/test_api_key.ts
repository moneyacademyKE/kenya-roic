
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "";

async function testKey() {
  if (!API_KEY) {
    console.error("❌ GEMINI_API_KEY is not set in environment.");
    return;
  }

  console.log("🧪 Testing Gemini API Key...");
  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    const result = await model.generateContent("Say 'API Key is Active' if you can read this.");
    console.log("✅ Response:", (await result.response).text().trim());
  } catch (e: any) {
    console.error("❌ API Test Failed:", e.message);
  }
}

testKey();
