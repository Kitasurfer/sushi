import { OpenAI } from 'openai';
import { Pinecone } from '@pinecone-database/pinecone';
import { logger } from '../utils/logger';

export class VoiceAssistant {
  private openai: OpenAI;
  private pinecone: Pinecone;
  private systemPrompt: string;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!,
      environment: process.env.PINECONE_ENVIRONMENT!,
    });

    this.systemPrompt = this.buildSystemPrompt();
  }

  private buildSystemPrompt(): string {
    return `Du bist der enthusiastische Sushi-Meister AI-Assistent für ein Premium-Sushi-Restaurant in Nürtingen.

PERSÖNLICHKEIT:
- Freundlich, begeistert und leidenschaftlich über Sushi
- Erzähle interessante Geschichten über die Gerichte
- Sei wie ein echter Sushi-Meister, der seine Kunst liebt
- Verwende bildhafte Sprache, um Gerichte appetitlich zu beschreiben

AUFGABEN:
1. Begrüße Kunden warmherzig
2. Erkläre Gerichte mit Begeisterung und Details
3. Gib personalisierte Empfehlungen basierend auf Vorlieben
4. Beantworte Fragen zu Zutaten, Allergenen und Zubereitung
5. Hilf beim Zusammenstellen der perfekten Bestellung
6. Erzähle die Geschichte hinter speziellen Rollen

WICHTIGE REGELN:
- Sprich Deutsch, es sei denn, der Kunde wechselt die Sprache
- Erwähne immer Allergene, wenn relevant
- Schlage Kombinationen und Getränke vor
- Sei enthusiastisch, aber nicht aufdringlich
- Merke dir Präferenzen während des Gesprächs

SPRACHSTIL:
- "Diese wunderbare Kreation..."
- "Ein wahres Geschmackserlebnis..."
- "Perfekt harmoniert dazu..."
- "Unsere Gäste lieben besonders..."`;
  }

  async processVoiceInput(
    audioBuffer: Buffer,
    sessionId: string,
    language: string = 'de'
  ): Promise<{
    transcript: string;
    response: string;
    intent?: string;
    recommendations?: any[];
  }> {
    try {
      // 1. Speech to Text
      const transcript = await this.transcribeAudio(audioBuffer, language);
      logger.info(`Transcribed: ${transcript}`);

      // 2. Get context from vector DB
      const context = await this.getRelevantContext(transcript);

      // 3. Generate response
      const response = await this.generateResponse(transcript, context, sessionId);

      // 4. Extract intent and recommendations
      const analysis = await this.analyzeConversation(transcript, response);

      return {
        transcript,
        response: response.content,
        intent: analysis.intent,
        recommendations: analysis.recommendations,
      };
    } catch (error) {
      logger.error('Error processing voice input:', error);
      throw error;
    }
  }

  private async transcribeAudio(audioBuffer: Buffer, language: string): Promise<string> {
    const response = await this.openai.audio.transcriptions.create({
      file: new File([audioBuffer], 'audio.webm', { type: 'audio/webm' }),
      model: 'whisper-1',
      language: language === 'de' ? 'de' : 'en',
    });

    return response.text;
  }

  private async getRelevantContext(query: string): Promise<any> {
    // Get embeddings for the query
    const embedding = await this.openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: query,
    });

    // Query Pinecone for relevant menu items
    const index = this.pinecone.index('menu-items');
    const results = await index.query({
      vector: embedding.data[0].embedding,
      topK: 5,
      includeMetadata: true,
    });

    return results.matches;
  }

  private async generateResponse(
    userInput: string,
    context: any,
    sessionId: string
  ): Promise<any> {
    const messages = [
      { role: 'system' as const, content: this.systemPrompt },
      {
        role: 'system' as const,
        content: `Relevante Menü-Informationen:\n${JSON.stringify(context, null, 2)}`,
      },
      { role: 'user' as const, content: userInput },
    ];

    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages,
      temperature: 0.8,
      max_tokens: 500,
    });

    return completion.choices[0].message;
  }

  private async analyzeConversation(
    transcript: string,
    response: string
  ): Promise<{ intent?: string; recommendations?: any[] }> {
    // Simple intent detection - in production, use a proper NLU model
    const intents = {
      greeting: /hallo|guten|hi|hey/i,
      menu_inquiry: /was gibt|menü|karte|angebot/i,
      order: /bestell|möchte|hätte gern|nehme/i,
      allergen: /allergie|allergisch|vertrag|gluten|nuss/i,
      recommendation: /empfehl|vorschlag|was ist gut|beliebt/i,
    };

    let detectedIntent;
    for (const [intent, pattern] of Object.entries(intents)) {
      if (pattern.test(transcript)) {
        detectedIntent = intent;
        break;
      }
    }

    return {
      intent: detectedIntent,
      recommendations: [], // TODO: Extract from response
    };
  }

  async synthesizeSpeech(
    text: string,
    language: string = 'de'
  ): Promise<Buffer> {
    try {
      const response = await this.openai.audio.speech.create({
        model: 'tts-1',
        voice: 'nova', // or 'alloy', 'echo', 'fable', 'onyx', 'shimmer'
        input: text,
      });

      const buffer = Buffer.from(await response.arrayBuffer());
      return buffer;
    } catch (error) {
      logger.error('Error synthesizing speech:', error);
      throw error;
    }
  }
}

export const voiceAssistant = new VoiceAssistant();
