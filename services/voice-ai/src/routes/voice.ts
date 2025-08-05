import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { openAIService } from '../services/openai.service';
import { sessionService } from '../services/session.service';

interface VoiceMessage {
  type: 'audio' | 'text' | 'connect' | 'disconnect';
  sessionId?: string;
  language?: 'de' | 'en' | 'ru' | 'tr';
  audioData?: string; // base64 encoded audio
  text?: string;
}

export async function voiceRouter(fastify: FastifyInstance) {
  // WebSocket connection for voice chat
  fastify.register(async function (fastify) {
    fastify.get('/voice', { websocket: true }, (connection, req) => {
      const sessionId = sessionService.createSession();
      
      connection.send(JSON.stringify({
        type: 'connected',
        sessionId,
        message: 'Voice assistant connected. Wie kann ich Ihnen helfen?'
      }));

      connection.on('message', async (message) => {
        try {
          const data = JSON.parse(message.toString()) as VoiceMessage;
          
          // Basic validation
          if (!data.type || !['audio', 'text', 'connect', 'disconnect'].includes(data.type)) {
            throw new Error('Invalid message type');
          }

          switch (data.type) {
            case 'audio':
              if (data.audioData) {
                const response = await openAIService.processAudio(
                  data.audioData,
                  data.language || 'de',
                  sessionId
                );
                connection.send(JSON.stringify({
                  type: 'response',
                  text: response.text,
                  audioUrl: response.audioUrl,
                  sessionId
                }));
              }
              break;

            case 'text':
              if (data.text) {
                const response = await openAIService.processText(
                  data.text,
                  data.language || 'de',
                  sessionId
                );
                connection.send(JSON.stringify({
                  type: 'response',
                  text: response.text,
                  audioUrl: response.audioUrl,
                  sessionId
                }));
              }
              break;

            case 'disconnect':
              sessionService.destroySession(sessionId);
              connection.close();
              break;
          }
        } catch (error) {
          console.error('Voice processing error:', error);
          connection.send(JSON.stringify({
            type: 'error',
            message: 'Entschuldigung, es gab einen Fehler bei der Verarbeitung.',
            sessionId
          }));
        }
      });

      connection.on('close', () => {
        sessionService.destroySession(sessionId);
      });
    });
  });

  // REST endpoints
  fastify.post('/voice/text', {
    schema: {
      tags: ['voice'],
      summary: 'Process text input via REST',
      body: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          language: { type: 'string', enum: ['de', 'en', 'ru', 'tr'], default: 'de' },
          sessionId: { type: 'string' },
        },
        required: ['text'],
      },
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { text, language = 'de', sessionId } = request.body as any;
      
      if (!text) {
        return reply.status(400).send({ error: 'Text is required' });
      }

      const response = await openAIService.processText(text, language, sessionId);
      
      return reply.send({
        success: true,
        data: response
      });
    } catch (error) {
      console.error('Text processing error:', error);
      return reply.status(500).send({ 
        error: 'Internal server error',
        message: 'Failed to process text'
      });
    }
  });

  // Get session info
  fastify.get('/voice/session/:sessionId', {
    schema: {
      tags: ['voice'],
      summary: 'Get session information',
      params: {
        type: 'object',
        properties: {
          sessionId: { type: 'string' },
        },
        required: ['sessionId'],
      },
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const { sessionId } = request.params as { sessionId: string };
      const session = sessionService.getSession(sessionId);
      
      if (!session) {
        return reply.status(404).send({ error: 'Session not found' });
      }

      return reply.send({
        success: true,
        data: {
          sessionId,
          createdAt: session.createdAt,
          language: session.language,
          messageCount: session.messages.length
        }
      });
    } catch (error) {
      console.error('Session error:', error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
}
