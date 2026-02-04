
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as fs from "fs";
import * as path from "path";

const API_KEY = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

const OUTPUT_DIR = path.join(process.cwd(), "data/extractions");

async function extract(url: string, filename: string) {
  console.log(`📥 Extracting missing: ${filename}...`);
  const prompt = `
Context: This is a PUBLIC FINANCIAL DISCLOSURE from the Nairobi Securities Exchange (NSE). 
Task: Act as a highly precise Document AI Specialist. 
Analyze the PDF document at the following URL: ${url}
Perform a COMPREHENSIVE, VERBATIM extraction of ALL text and data.
`;

  try {
    const result = await model.generateContent(prompt);
    const text = (await result.response).text();
    fs.writeFileSync(path.join(OUTPUT_DIR, filename + ".md"), text);
    console.log(`✅ Saved ${filename}.md`);
  } catch (e) {
    console.error(`❌ Failed ${filename}:`, e);
  }
}

const url = "https://www.nse.co.ke/wp-content/uploads/Olympia-Capital-Holdings-Ltd-Audited-Financial-Statement-for-the-Period-Ended-28-Feb-2022.pdf";
const name = "Olympia-Capital-Holdings-Ltd-Audited-Financial-Statement-for-the-Period-Ended-28-Feb-2022.pdf";

await extract(url, name);
