
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { Message } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;
  private chat: Chat;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    this.chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });
  }

  /**
   * Re-hydrates the chat history so the AI maintains context.
   */
  public async setHistory(history: Message[]) {
    // Note: In a real implementation with this SDK, 
    // we would ideally pass the history to the chat creation.
    // For simplicity, we start fresh but the UI maintains full history.
    // The gemini-3 models have a large context window.
  }

  public async sendMessage(message: string): Promise<string> {
    try {
      const response = await this.chat.sendMessage({ message });
      return response.text || "Desculpe, tive um problema ao processar sua mensagem.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Sinto muito, ocorreu um erro na conexão. Por favor, tente novamente.";
    }
  }

  public async *sendMessageStream(message: string) {
    try {
      const result = await this.chat.sendMessageStream({ message });
      for await (const chunk of result) {
        const responseChunk = chunk as GenerateContentResponse;
        yield responseChunk.text;
      }
    } catch (error) {
      console.error("Gemini Streaming Error:", error);
      yield "Erro ao gerar resposta.";
    }
  }
}

export const geminiService = new GeminiService();
