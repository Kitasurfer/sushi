import { ConversationTurn, VoiceSession } from '@sushi-platform/shared-types';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';

export interface ActiveSession {
  id: string;
  customerId?: string;
  language: string;
  startTime: Date;
  turns: ConversationTurn[];
  context: Map<string, any>;

  addTurn(speaker: 'user' | 'assistant', text: string, intent?: string): void;
  getContext(key: string): any;
  setContext(key: string, value: any): void;
}

class SessionImpl implements ActiveSession {
  turns: ConversationTurn[] = [];
  context: Map<string, any> = new Map();

  constructor(
    public id: string,
    public language: string = 'de',
    public customerId?: string,
    public startTime: Date = new Date()
  ) {}

  addTurn(speaker: 'user' | 'assistant', text: string, intent?: string): void {
    this.turns.push({
      speaker,
      text,
      timestamp: new Date(),
      intent,
      sentiment: undefined // TODO: Add sentiment analysis
    });
  }

  getContext(key: string): any {
    return this.context.get(key);
  }

  setContext(key: string, value: any): void {
    this.context.set(key, value);
  }
}

export class SessionManager {
  private sessions: Map<string, ActiveSession> = new Map();

  createSession(
    sessionId: string,
    language: string = 'de',
    customerId?: string
  ): ActiveSession {
    const session = new SessionImpl(sessionId, language, customerId);
    this.sessions.set(sessionId, session);
    logger.info(`Created session: ${sessionId}`);
    return session;
  }

  getSession(sessionId: string): ActiveSession | undefined {
    return this.sessions.get(sessionId);
  }

  async endSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return;
    }

    await this.saveSession(sessionId);
    this.sessions.delete(sessionId);
    logger.info(`Ended session: ${sessionId}`);
  }

  async saveSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return;
    }

    try {
      // Save to database
      const dbSession = await prisma.voiceSession.create({
        data: {
          id: session.id,
          customerId: session.customerId,
          language: session.language as any,
          startTime: session.startTime,
          endTime: new Date(),
          turns: {
            create: session.turns.map(turn => ({
              speaker: turn.speaker === 'user' ? 'USER' : 'ASSISTANT',
              text: turn.text,
              intent: turn.intent,
              sentiment: turn.sentiment,
              timestamp: turn.timestamp
            }))
          }
        }
      });

      logger.info(`Saved session to database: ${dbSession.id}`);
    } catch (error) {
      logger.error('Error saving session:', error);
    }
  }

  // Clean up old sessions
  async cleanupSessions(): Promise<void> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    for (const [id, session] of this.sessions.entries()) {
      if (session.startTime < oneHourAgo) {
        await this.endSession(id);
      }
    }
  }
}

export const sessionManager = new SessionManager();

// Cleanup old sessions every 30 minutes
setInterval(() => {
  sessionManager.cleanupSessions();
}, 30 * 60 * 1000);
