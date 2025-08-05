interface SessionMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

interface VoiceSession {
  id: string;
  createdAt: Date;
  lastActivity: Date;
  language: string;
  messages: SessionMessage[];
}

class SessionService {
  private sessions = new Map<string, VoiceSession>();
  private readonly SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Start cleanup interval
    this.startCleanup();
  }

  createSession(language: string = 'de'): string {
    const sessionId = this.generateSessionId();
    const session: VoiceSession = {
      id: sessionId,
      createdAt: new Date(),
      lastActivity: new Date(),
      language,
      messages: []
    };

    this.sessions.set(sessionId, session);
    return sessionId;
  }

  getSession(sessionId: string): VoiceSession | null {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivity = new Date();
      return session;
    }
    return null;
  }

  addMessage(sessionId: string, role: 'user' | 'assistant', content: string): void {
    const session = this.getSession(sessionId);
    if (session) {
      session.messages.push({
        role,
        content,
        timestamp: new Date()
      });
      session.lastActivity = new Date();
    }
  }

  destroySession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  getAllSessions(): VoiceSession[] {
    return Array.from(this.sessions.values());
  }

  getSessionCount(): number {
    return this.sessions.size;
  }

  cleanup(): void {
    const now = new Date();
    const expiredSessions: string[] = [];

    for (const [sessionId, session] of this.sessions.entries()) {
      const timeSinceLastActivity = now.getTime() - session.lastActivity.getTime();
      if (timeSinceLastActivity > this.SESSION_TIMEOUT) {
        expiredSessions.push(sessionId);
      }
    }

    for (const sessionId of expiredSessions) {
      this.sessions.delete(sessionId);
    }

    if (expiredSessions.length > 0) {
      console.log(`Cleaned up ${expiredSessions.length} expired sessions`);
    }
  }

  private startCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    // Run cleanup every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  private generateSessionId(): string {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 15);
    return `voice_${timestamp}_${randomPart}`;
  }

  // Graceful shutdown
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.sessions.clear();
  }
}

export const sessionService = new SessionService();

// Graceful shutdown on process termination
process.on('SIGTERM', () => {
  sessionService.destroy();
});

process.on('SIGINT', () => {
  sessionService.destroy();
});
