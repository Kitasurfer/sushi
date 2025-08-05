import nodemailer from 'nodemailer';
import { Order } from '@prisma/client';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async sendOrderConfirmation(order: any) {
    try {
      const emailTemplate = this.getOrderConfirmationTemplate(order);
      
      await this.transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: order.customer.email,
        subject: `Bestellbestätigung #${order.id} - Sakura Sushi`,
        html: emailTemplate
      });

      console.log(`Order confirmation email sent to ${order.customer.email}`);
    } catch (error) {
      console.error('Error sending order confirmation email:', error);
      throw error;
    }
  }

  async sendOrderStatusUpdate(order: any, newStatus: string) {
    try {
      const emailTemplate = this.getStatusUpdateTemplate(order, newStatus);
      
      await this.transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: order.customer.email,
        subject: `Status Update - Bestellung #${order.id}`,
        html: emailTemplate
      });

      console.log(`Status update email sent to ${order.customer.email}`);
    } catch (error) {
      console.error('Error sending status update email:', error);
      throw error;
    }
  }

  private getOrderConfirmationTemplate(order: any): string {
    const itemsHtml = order.items.map((item: any) => `
      <div class="item">
        <span>${item.menuItem.nameDE} (${item.quantity}x)</span>
        <span>€${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Bestellbestätigung</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ff6b6b; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f8f9fa; }
            .order-details { background-color: white; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
            .total { font-weight: bold; font-size: 1.2em; padding-top: 10px; }
            .footer { text-align: center; padding: 20px; color: #666; }
            .button { display: inline-block; padding: 10px 20px; background-color: #ff6b6b; color: white; text-decoration: none; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Bestellung bestätigt!</h1>
              <p>Vielen Dank für Ihre Bestellung bei Sakura Sushi</p>
            </div>
            <div class="content">
              <p>Hallo ${order.customer.name},</p>
              <p>Ihre Bestellung #${order.id} wurde erfolgreich aufgegeben und wird in Kürze zubereitet.</p>
              
              <div class="order-details">
                <h3>Bestelldetails:</h3>
                ${itemsHtml}
                <div class="total">
                  Gesamt: €${order.totalAmount.toFixed(2)}
                </div>
              </div>

              <p><strong>Lieferadresse:</strong><br>
              ${order.deliveryAddress.street}<br>
              ${order.deliveryAddress.city}, ${order.deliveryAddress.zipCode}</p>

              <p><strong>Voraussichtliche Lieferzeit:</strong> ${order.estimatedDeliveryTime} Minuten</p>

              <p>
                <a href="${process.env.FRONTEND_URL}/track-order/${order.id}" class="button">
                  Bestellung verfolgen
                </a>
              </p>
            </div>
            <div class="footer">
              <p>Bei Fragen erreichen Sie uns unter:<br>
              📞 ${process.env.NEXT_PUBLIC_RESTAURANT_PHONE}<br>
              📧 ${process.env.NEXT_PUBLIC_RESTAURANT_EMAIL}</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getStatusUpdateTemplate(order: any, newStatus: string): string {
    const statusMessages = {
      PREPARING: 'Ihre Bestellung wird gerade zubereitet',
      READY: 'Ihre Bestellung ist fertig und wird bald geliefert',
      DELIVERING: 'Ihre Bestellung ist unterwegs',
      DELIVERED: 'Ihre Bestellung wurde erfolgreich zugestellt'
    };

    const message = statusMessages[newStatus as keyof typeof statusMessages] || 'Status wurde aktualisiert';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Status Update</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #28a745; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f8f9fa; }
            .status-badge { display: inline-block; padding: 8px 16px; background-color: #28a745; color: white; border-radius: 20px; font-weight: bold; }
            .footer { text-align: center; padding: 20px; color: #666; }
            .button { display: inline-block; padding: 10px 20px; background-color: #ff6b6b; color: white; text-decoration: none; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Status Update</h1>
              <p>Bestellung #${order.id}</p>
            </div>
            <div class="content">
              <p>Hallo ${order.customer.name},</p>
              <p>${message}</p>
              
              <p>Aktueller Status: <span class="status-badge">${newStatus}</span></p>

              <p>
                <a href="${process.env.FRONTEND_URL}/track-order/${order.id}" class="button">
                  Live verfolgen
                </a>
              </p>
            </div>
            <div class="footer">
              <p>Vielen Dank für Ihr Vertrauen!<br>
              Ihr Sakura Sushi Team</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();
