import OpenAI from 'openai';
import { sessionService } from './session.service';

interface ProcessResponse {
  text: string;
  audioUrl?: string;
}

class OpenAIService {
  private client: OpenAI | null = null;
  private initialized = false;

  async initialize() {
    if (!process.env.OPENAI_API_KEY) {
      console.warn('OpenAI API key not found. Voice AI will work in mock mode.');
      this.initialized = true;
      return;
    }

    try {
      this.client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
      
      // Test the connection
      await this.client.models.list();
      this.initialized = true;
      console.log('OpenAI service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize OpenAI service:', error);
      throw error;
    }
  }

  async processAudio(audioData: string, language: string, sessionId: string): Promise<ProcessResponse> {
    if (!this.initialized) {
      return this.getMockResponse(language);
    }

    if (!this.client) {
      return this.getMockResponse(language);
    }

    try {
      // Convert base64 audio to buffer
      const audioBuffer = Buffer.from(audioData, 'base64');
      
      // Convert speech to text
      const transcription = await this.client.audio.transcriptions.create({
        file: new File([audioBuffer], 'audio.webm', { type: 'audio/webm' }),
        model: process.env.STT_MODEL || 'whisper-1',
        language: language === 'de' ? 'de' : 'en',
      });

      const text = transcription.text;
      if (!text) {
        return {
          text: language === 'de' ? 'Entschuldigung, ich konnte Sie nicht verstehen.' : 'Sorry, I could not understand you.'
        };
      }

      // Process the text
      return await this.processText(text, language, sessionId);
    } catch (error) {
      console.error('Audio processing error:', error);
      return {
        text: language === 'de' 
          ? 'Entschuldigung, es gab einen Fehler bei der Sprachverarbeitung.' 
          : 'Sorry, there was an error processing your voice.'
      };
    }
  }

  async processText(text: string, language: string, sessionId: string): Promise<ProcessResponse> {
    if (!this.initialized || !this.client) {
      return this.getMockResponse(language, text);
    }

    try {
      // Get session context
      const session = sessionService.getSession(sessionId);
      const messages = session ? session.messages : [];

      // Add user message to session
      if (session) {
        sessionService.addMessage(sessionId, 'user', text);
      }

      // Prepare system prompt
      const systemPrompt = this.getSystemPrompt(language);
      
      // Create chat completion
      const completion = await this.client.chat.completions.create({
        model: process.env.CHAT_MODEL || 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.slice(-10), // Last 10 messages for context
          { role: 'user', content: text }
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const responseText = completion.choices[0]?.message?.content || 'Entschuldigung, ich konnte keine Antwort generieren.';

      // Add assistant response to session
      if (session) {
        sessionService.addMessage(sessionId, 'assistant', responseText);
      }

      // Generate speech (optional)
      let audioUrl: string | undefined;
      if (process.env.TTS_VOICE) {
        audioUrl = await this.generateSpeech(responseText, language);
      }

      return {
        text: responseText,
        audioUrl
      };
    } catch (error) {
      console.error('Text processing error:', error);
      return {
        text: language === 'de' 
          ? 'Entschuldigung, es gab einen Fehler bei der Textverarbeitung.' 
          : 'Sorry, there was an error processing your text.'
      };
    }
  }

  private async generateSpeech(text: string, language: string): Promise<string | undefined> {
    if (!this.client) return undefined;

    try {
      const response = await this.client.audio.speech.create({
        model: 'tts-1',
        voice: process.env.TTS_VOICE as any || 'nova',
        input: text,
        response_format: 'mp3',
      });

      // In a real implementation, you would save this to a file server
      // and return the URL. For now, we'll return a placeholder.
      const audioBuffer = Buffer.from(await response.arrayBuffer());
      const base64Audio = audioBuffer.toString('base64');
      
      return `data:audio/mp3;base64,${base64Audio}`;
    } catch (error) {
      console.error('Speech generation error:', error);
      return undefined;
    }
  }

  private getSystemPrompt(language: string): string {
    const prompts = {
      de: `Du bist ein freundlicher KI-Assistent für ein Sushi-Restaurant namens "Sakura Sushi". 
           Du hilfst Kunden bei der Bestellung, beantwortest Fragen über das Menü und gibst Empfehlungen.
           Antworte immer höflich und hilfsbereit auf Deutsch. Halte die Antworten kurz und präzise.
           Das Restaurant bietet verschiedene Sushi-Arten: Nigiri, Maki, Uramaki, Sashimi und mehr.
           Falls Kunden nach Allergenen oder Inhaltsstoffen fragen, empfiehl ihnen, das Personal zu fragen.`,
      
      en: `You are a friendly AI assistant for a sushi restaurant called "Sakura Sushi".
           You help customers with orders, answer menu questions, and give recommendations.
           Always respond politely and helpfully in English. Keep responses short and precise.
           The restaurant offers various sushi types: Nigiri, Maki, Uramaki, Sashimi and more.
           If customers ask about allergens or ingredients, recommend they ask the staff.`,
      
      ru: `Ты дружелюбный ИИ-помощник суши-ресторана "Sakura Sushi".
           Ты помогаешь клиентам с заказами, отвечаешь на вопросы о меню и даешь рекомендации.
           Всегда отвечай вежливо и полезно на русском языке. Держи ответы короткими и точными.`,
      
      tr: `Sakura Sushi adlı suşi restoranının dostane AI asistanısın.
           Müşterilere sipariş konusunda yardım ediyor, menü sorularını yanıtlıyor ve öneriler veriyorsun.
           Her zaman Türkçe olarak kibar ve yardımcı yanıtlar ver. Yanıtları kısa ve öz tut.`
    };

    return prompts[language as keyof typeof prompts] || prompts.de;
  }

  private getMockResponse(language: string, userText?: string): ProcessResponse {
    const mockResponses = {
      de: [
        'Willkommen bei Sakura Sushi! Wie kann ich Ihnen heute helfen?',
        'Gerne helfe ich Ihnen bei der Auswahl. Was für Sushi mögen Sie denn?',
        'Unsere Spezialität ist der Dragon Roll. Soll ich ihn Ihnen empfehlen?',
        'Möchten Sie noch etwas zu Ihrer Bestellung hinzufügen?'
      ],
      en: [
        'Welcome to Sakura Sushi! How can I help you today?',
        'I\'d be happy to help you choose. What kind of sushi do you like?',
        'Our specialty is the Dragon Roll. Should I recommend it to you?',
        'Would you like to add anything else to your order?'
      ]
    };

    const responses = mockResponses[language as keyof typeof mockResponses] || mockResponses.de;
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];

    return { text: randomResponse };
  }
}

export const openAIService = new OpenAIService();
