import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Order Status Notifications
  app.post("/api/order-status-notification", async (req, res) => {
    const { orderId, status, customerEmail, customerName } = req.body;

    if (!process.env.RESEND_API_KEY) {
      console.warn("RESEND_API_KEY is missing. Email skipped.");
      return res.status(200).json({ status: "skipped", message: "API key missing" });
    }

    try {
      const subject = `Order Status Update: ${status.toUpperCase()}`;
      const html = `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #333;">Order status changed to ${status}</h2>
          <p>Hi ${customerName || 'Customer'},</p>
          <p>Your order <strong>#${orderId.slice(-6).toUpperCase()}</strong> is now <strong>${status}</strong>.</p>
          <p>Thanks for ordering from Natural Tones!</p>
        </div>
      `;

      await resend.emails.send({
        from: 'Natural Tones <onboarding@resend.dev>', 
        to: customerEmail,
        subject: subject,
        html: html,
      });

      res.json({ status: "ok" });
    } catch (error) {
      console.error("Email error:", error);
      res.status(500).json({ status: "error", error: "Failed to send email" });
    }
  });

  // API Route for Detailed Order Receipts
  app.post("/api/send-order-receipt", async (req, res) => {
    const { orderId, customerEmail, customerName, items, total, estimatedTime } = req.body;

    if (!process.env.RESEND_API_KEY) {
      return res.status(200).json({ status: "skipped", message: "API key missing" });
    }

    try {
      const itemsHtml = items.map((item: any) => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px; border-bottom: 1px solid #f0f0f0; padding-bottom: 8px;">
          <div>
            <strong style="color: #2d3027;">${item.quantity}x ${item.name}</strong>
            ${item.instructions ? `<div style="font-size: 11px; color: #888; font-style: italic;">"${item.instructions}"</div>` : ''}
          </div>
          <div style="color: #2d3027; font-weight: bold;">£${(item.price * item.quantity).toFixed(2)}</div>
        </div>
      `).join('');

      const html = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3027;">
          <div style="background-color: #1d6b46; padding: 30px; border-radius: 20px 20px 0 0; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px;">Order Receipt</h1>
            <p style="margin: 5px 0 0; opacity: 0.8; font-size: 12px;">ORDER #${orderId.slice(-6).toUpperCase()}</p>
          </div>
          
          <div style="padding: 30px; border: 1px solid #e8e4db; border-top: none; border-radius: 0 0 20px 20px; background-color: #ffffff;">
            <p style="font-size: 16px;">Hi <strong>${customerName || 'Customer'}</strong>,</p>
            <p style="font-size: 14px; color: #666;">Thank you for your order! We've received your request and started working on it.</p>
            
            <div style="margin: 30px 0; background-color: #fcfbf8; padding: 20px; border-radius: 15px;">
              <h3 style="margin-top: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #1d6b46;">Order Details</h3>
              ${itemsHtml}
              <div style="display: flex; justify-content: space-between; margin-top: 20px; padding-top: 20px; border-top: 2px solid #e8e4db;">
                <strong style="font-size: 18px;">Total</strong>
                <strong style="font-size: 22px; color: #1d6b46;">£${total.toFixed(2)}</strong>
              </div>
            </div>

            <div style="text-align: center; padding: 20px; background-color: #f0f4f1; border-radius: 15px; margin-bottom: 30px;">
              <div style="font-size: 10px; text-transform: uppercase; font-weight: 800; color: #1d6b46; margin-bottom: 5px;">Estimated Arrival</div>
              <div style="font-size: 24px; font-weight: 900; color: #2d3027;">${estimatedTime || '15-25 min'}</div>
            </div>

            <p style="font-size: 12px; color: #999; text-align: center; margin-top: 40px;">
              Natural Tones Sushi & More • Order via Web App<br/>
              Support: contact@naturaltones.com
            </p>
          </div>
        </div>
      `;

      await resend.emails.send({
        from: 'Great Food <onboarding@resend.dev>',
        to: customerEmail,
        subject: `Your Receipt from Natural Tones - Order #${orderId.slice(-6).toUpperCase()}`,
        html: html,
      });

      res.json({ status: "ok" });
    } catch (error) {
      console.error("Receipt email error:", error);
      res.status(500).json({ status: "error", error: "Failed to send receipt email" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
