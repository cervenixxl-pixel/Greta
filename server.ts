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
        from: 'Natural Tones <onboarding@resend.dev>', // Resend default for unverified domains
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
