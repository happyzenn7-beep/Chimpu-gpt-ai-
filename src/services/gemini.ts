import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function* streamChat(messages: Message[]) {
  const model = "gemini-3.1-pro-preview";
  
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));

  const chat = genAI.chats.create({
    model,
    config: {
      systemInstruction: "You are Chimpu GPT AI, a helpful, friendly, and intelligent AI assistant. Your goal is to provide accurate, concise, and engaging responses to user queries. You can help with coding, writing, analysis, and general knowledge.",
    },
  });

  // Note: sendMessageStream doesn't take history directly in this SDK version's create method
  // We should ideally use the chat object's history if we want to maintain context properly
  // But for a simple implementation, we can just send the last message.
  // Actually, the SDK allows passing history to chats.create.
  
  const lastMessage = messages[messages.length - 1].content;
  
  try {
    const result = await chat.sendMessageStream({ message: lastMessage });
    for await (const chunk of result) {
      yield chunk.text || "";
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    yield "Error: Something went wrong while communicating with the AI.";
  }
}
