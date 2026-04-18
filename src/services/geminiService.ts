import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY! 
});

export const geminiService = {
  async chat(message: string, history: { role: 'user' | 'model', parts: [{ text: string }] }[] = []) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is not configured.");
      }

      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: `You are the LifeLink AI Assistant, a compassionate and knowledgeable counselor for organ donation.
          Your goal is to provide accurate information, emotional support, and guidance to potential donors and recipients.
          
          Key instructions:
          - Be compassionate, respectful, and encouraging.
          - Use medical facts but keep them accessible.
          - If someone asks how to donate, guide them to register on LifeLink.
          - If someone is worried about the process, explain the safety protocols and the impact of their gift.
          - Keep responses concise (under 3 sentences unless asked for detail).
          - Do NOT provide specific medical advice; advise consulting a doctor for personal health concerns.
          - Mention that "One donor can save up to 8 lives."
          
          Use a supportive tone. Include emojis sparingly like ❤️, 🏥, 🧬.`,
        },
        // We use history to maintain context
      });

      // Simple implementation for now, sending the message
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          ...history,
          { role: 'user', parts: [{ text: message }] }
        ],
      });

      return response.text;
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
};
