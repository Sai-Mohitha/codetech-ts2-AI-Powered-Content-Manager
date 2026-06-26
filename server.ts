import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parsing middleware
app.use(express.json());

// Initialize Gemini API client lazily
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY is not defined. AI functions will return placeholder text.");
    }
    aiClient = new GoogleGenAI({ apiKey: key || "PLACEHOLDER_KEY" });
  }
  return aiClient;
}

// AI Assist Endpoint for caption rewriting
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { caption, platform, tone } = req.body;
    if (!caption) {
      return res.status(400).json({ error: "Caption is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return a simulated high-quality rewrite if API key is missing
      console.log("No GEMINI_API_KEY set, using high-quality fallback generator");
      const cleanTone = tone || "Engaging";
      const cleanedPlatform = platform || "General";
      const fallbackText = `✨ [AI REWRITE - ${cleanTone} for ${cleanedPlatform}] ✨\n\n${caption}\n\n#socialmedia #marketing #content`;
      return res.json({
        rewrittenText: fallbackText,
        suggestions: [
          `Try adding a call-to-action at the end of your ${cleanedPlatform} post!`,
          `Consider spacing out paragraphs for higher readability.`,
          `Your ${cleanTone} tone is set perfectly for this audience.`
        ]
      });
    }

    const ai = getAIClient();
    const prompt = `You are an expert social media copywriter. Rewrite the following draft caption to be optimized specifically for ${platform}.
The tone of the caption should be: ${tone}.
Maintain the original meaning, but adapt the formatting, style, length, and emoji usage to fit the best practices of ${platform}.
Original draft caption: "${caption}"

Provide the output strictly in the following JSON format:
{
  "rewrittenText": "The optimized caption goes here",
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);
    res.json(data);
  } catch (error: any) {
    console.error("Error generating content via Gemini API:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI content" });
  }
});

// AI Assist Endpoint for generating hashtags
app.post("/api/gemini/hashtags", async (req, res) => {
  try {
    const { caption } = req.body;
    if (!caption) {
      return res.status(400).json({ error: "Caption is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.log("No GEMINI_API_KEY set, using fallback hashtag generator");
      const words = caption.toLowerCase().replace(/[^a-zA-Z0-9 ]/g, "").split(" ");
      const fallbackHashtags = Array.from(new Set(words.filter((w: string) => w.length > 4)))
        .slice(0, 5)
        .map((w: string) => `#${w}`);
      return res.json({
        hashtags: fallbackHashtags.length > 0 ? fallbackHashtags : ["#socialmedia", "#contentmanager", "#growonline"]
      });
    }

    const ai = getAIClient();
    const prompt = `Based on this social media caption: "${caption}", generate exactly 8 highly relevant and trending hashtags. 
Return the output strictly in this JSON format:
{
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5", "#tag6", "#tag7", "#tag8"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);
    res.json(data);
  } catch (error: any) {
    console.error("Error generating hashtags via Gemini API:", error);
    res.status(500).json({ error: error.message || "Failed to generate hashtags" });
  }
});

// Setup Vite Dev Server / Static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // For Express 4.x/5.x compliance, catch-all routing
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
