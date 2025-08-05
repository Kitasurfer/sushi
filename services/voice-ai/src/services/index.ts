import { sessionService } from './session.service';
import { openAIService } from './openai.service';

export async function initializeServices() {
  try {
    // Initialize OpenAI service
    await openAIService.initialize();
    
    // Initialize session service (cleanup old sessions)
    sessionService.cleanup();
    
    console.log('All services initialized successfully');
  } catch (error) {
    console.error('Failed to initialize services:', error);
    throw error;
  }
}

export {
  sessionService,
  openAIService
};
