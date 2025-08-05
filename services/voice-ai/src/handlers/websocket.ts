import { FastifyInstance } from 'fastify';
import { WebSocket } from 'ws';
import { voiceAssistant } from '../services/voice-assistant';
import { sessionManager } from '../services/session-manager';
import { logger } from '../utils/logger';

interface VoiceMessage {
  type: 'audio' | 'text' | 'config' | 'end';
  data?: any;
  language?: string;
  sessionId?: string;
}

export class VoiceWebSocketHandler {
  constructor(private fastify: FastifyInstance) {}

  async handleConnection(socket: WebSocket, request: any) {
    const sessionId = this.generateSessionId();
    const session = sessionManager.createSession(sessionId);
    
    logger.info(`New voice session started: ${sessionId}`);
    
    // Send welcome message
    socket.send(JSON.stringify({
      type: 'welcome',
      sessionId,
      message: 'Willkommen bei Sushi Meister! Wie kann ich Ihnen helfen?'
    }));

    socket.on('message', async (message: Buffer) => {
      try {
        const parsed = this.parseMessage(message);
        
        switch (parsed.type) {
          case 'audio':
            await this.handleAudioMessage(socket, sessionId, parsed);
            break;
          case 'text':
            await this.handleTextMessage(socket, sessionId, parsed);
            break;
          case 'config':
            await this.handleConfigMessage(socket, sessionId, parsed);
            break;
          case 'end':
            await this.handleEndMessage(socket, sessionId);
            break;
        }
      } catch (error) {
        logger.error('WebSocket message error:', error);
        socket.send(JSON.stringify({
          type: 'error',
          message: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.'
        }));
      }
    });

    socket.on('close', () => {
      logger.info(`Voice session ended: ${sessionId}`);
      sessionManager.endSession(sessionId);
    });

    socket.on('error', (error) => {
      logger.error(`WebSocket error for session ${sessionId}:`, error);
    });
  }

  private async handleAudioMessage(
    socket: WebSocket,
    sessionId: string,
    message: VoiceMessage
  ) {
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    // Send processing indicator
    socket.send(JSON.stringify({ type: 'processing' }));

    // Process audio
    const audioBuffer = Buffer.from(message.data, 'base64');
    const result = await voiceAssistant.processVoiceInput(
      audioBuffer,
      sessionId,
      session.language
    );

    // Update session
    session.addTurn('user', result.transcript);
    session.addTurn('assistant', result.response);

    // Send transcript
    socket.send(JSON.stringify({
      type: 'transcript',
      text: result.transcript
    }));

    // Generate and send audio response
    const audioResponse = await voiceAssistant.synthesizeSpeech(
      result.response,
      session.language
    );

    socket.send(JSON.stringify({
      type: 'response',
      text: result.response,
      audio: audioResponse.toString('base64'),
      intent: result.intent,
      recommendations: result.recommendations
    }));

    // Handle specific intents
    if (result.intent === 'order' && result.recommendations) {
      socket.send(JSON.stringify({
        type: 'order_summary',
        items: result.recommendations,
        action: 'confirm_order'
      }));
    }
  }

  private async handleTextMessage(
    socket: WebSocket,
    sessionId: string,
    message: VoiceMessage
  ) {
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    // Process text input directly
    const result = await voiceAssistant.processTextInput(
      message.data,
      sessionId,
      session.language
    );

    // Update session
    session.addTurn('user', message.data);
    session.addTurn('assistant', result.response);

    // Send response
    socket.send(JSON.stringify({
      type: 'response',
      text: result.response,
      intent: result.intent,
      recommendations: result.recommendations
    }));
  }

  private async handleConfigMessage(
    socket: WebSocket,
    sessionId: string,
    message: VoiceMessage
  ) {
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    // Update session configuration
    if (message.language) {
      session.language = message.language;
    }

    socket.send(JSON.stringify({
      type: 'config_updated',
      language: session.language
    }));
  }

  private async handleEndMessage(
    socket: WebSocket,
    sessionId: string
  ) {
    const session = sessionManager.getSession(sessionId);
    if (!session) {
      return;
    }

    // Save session data
    await sessionManager.saveSession(sessionId);

    socket.send(JSON.stringify({
      type: 'session_ended',
      message: 'Vielen Dank für Ihren Besuch! Bis zum nächsten Mal!'
    }));

    socket.close();
  }

  private parseMessage(message: Buffer): VoiceMessage {
    try {
      // Check if it's binary audio data
      if (message[0] !== 123) { // 123 is '{' in ASCII
        return {
          type: 'audio',
          data: message
        };
      }

      // Otherwise parse as JSON
      return JSON.parse(message.toString());
    } catch (error) {
      throw new Error('Invalid message format');
    }
  }

  private generateSessionId(): string {
    return `voice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const createVoiceWebSocketHandler = (fastify: FastifyInstance) => {
  return new VoiceWebSocketHandler(fastify);
};
