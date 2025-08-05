import twilio from 'twilio';
import { logger } from '../utils/logger';

interface SMSOptions {
  to: string;
  body: string;
}

class SMSService {
  private client: twilio.Twilio | null = null;
  private fromNumber: string;
  private isConfigured = false;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    
    if (!accountSid || !authToken || accountSid === 'your_twilio_account_sid') {
      logger.warn('Twilio credentials not configured - SMS service will work in mock mode');
      this.isConfigured = false;
      return;
    }

    try {
      this.client = twilio(accountSid, authToken);
      this.fromNumber = process.env.TWILIO_PHONE_NUMBER || '';
      this.isConfigured = true;
      logger.info('SMS service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize SMS service:', error);
      this.isConfigured = false;
    }
  }

  async sendSMS(options: SMSOptions): Promise<void> {
    if (!this.isConfigured || !this.client) {
      logger.info(`SMS mock mode - would send: "${options.body}" to ${options.to}`);
      return;
    }

    try {
      const message = await this.client.messages.create({
        body: options.body,
        from: this.fromNumber,
        to: options.to,
      });

      logger.info('SMS sent successfully', { 
        messageId: message.sid, 
        to: options.to 
      });
    } catch (error) {
      logger.error('Failed to send SMS', { error, to: options.to });
      // Don't throw - SMS is not critical
    }
  }

  async sendOrderConfirmationSMS(order: any): Promise<void> {
    const message = `Sakura Sushi: Bestellung #${order.id} bestätigt! Geschätzte Lieferzeit: ${order.estimatedDeliveryTime}. Verfolgen Sie Ihre Bestellung: ${process.env.FRONTEND_URL}/orders/${order.id}`;
    
    await this.sendSMS({
      to: order.customer.phone,
      body: message,
    });
  }

  async sendDeliveryNotificationSMS(order: any): Promise<void> {
    const message = `Sakura Sushi: Ihr Fahrer ist unterwegs! Bestellung #${order.id} wird in ca. 10-15 Minuten geliefert.`;
    
    await this.sendSMS({
      to: order.customer.phone,
      body: message,
    });
  }

  async sendOrderReadySMS(order: any): Promise<void> {
    const message = `Sakura Sushi: Ihre Bestellung #${order.id} ist fertig zur Abholung! Adresse: Hauptstraße 123, 12345 Berlin`;
    
    await this.sendSMS({
      to: order.customer.phone,
      body: message,
    });
  }

  async sendPromotionalSMS(customers: any[], promotion: string): Promise<void> {
    // Send promotional SMS in batches to avoid rate limits
    const batchSize = 100;
    const batches = [];
    
    for (let i = 0; i < customers.length; i += batchSize) {
      batches.push(customers.slice(i, i + batchSize));
    }

    for (const batch of batches) {
      await Promise.all(
        batch.map(customer => 
          this.sendSMS({
            to: customer.phone,
            body: promotion,
          })
        )
      );
      
      // Wait between batches to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  formatPhoneNumber(phone: string): string {
    // Format phone number to E.164 format
    // This is a simple implementation - you might need more robust handling
    let formatted = phone.replace(/\D/g, '');
    
    if (!formatted.startsWith('49')) {
      // Assume German number if not prefixed
      formatted = '49' + formatted.replace(/^0/, '');
    }
    
    return '+' + formatted;
  }
}

export const smsService = new SMSService();