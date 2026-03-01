import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from "express-rate-limit";
import { Resend } from 'resend';

dotenv.config();

console.log("ENV CHECK:", process.env.RESEND_API_KEY);

if (!process.env.RESEND_API_KEY || !process.env.EMAIL_TO) {
  console.error("❌ ENV VARIABLES NOT LOADED");
  process.exit(1);
}

const resend = new Resend(process.env.RESEND_API_KEY);

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ["GET", "POST"],
  credentials: true
}));

// Global Rate Limiter (Prevents Spam Attacks)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests. Please try again later."
});

app.use('/api', limiter);

app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

/* ==============================
   RENTAL ENQUIRY ROUTE
================================= */

app.post('/api/enquiry', async (req, res) => {
  try {
    console.log("📩 RAW BODY:", req.body);

    const { name, phone, location, message } = req.body;

    if (!name || !phone || !location || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const { error } = await resend.emails.send({
      from: 'Hunny AC <onboarding@resend.dev>',
      to: process.env.EMAIL_TO!,
      subject: `New Rental Enquiry from ${name}`,
      text: message
    });

    if (error) throw error;

    console.log("✅ Enquiry Email Sent");
    return res.json({ success: true });

  } catch (error: any) {
    console.error("🔥 FULL EMAIL ERROR:", error);
    return res.status(500).json({
      error: "Failed to send enquiry email",
      details: error?.message
    });
  }
});

/* ==============================
   REPAIR SERVICE ROUTE
================================= */

app.post('/api/repair', async (req, res) => {
  try {
    const { name, phone, address, serviceType, issueType, message } = req.body;

    if (!name || !phone || !address || !serviceType || !issueType) {
      return res.status(400).json({ error: 'All required fields missing' });
    }

    const emailContent = `
REPAIR SERVICE REQUEST

Problem Type: ${issueType}
Service Type: ${serviceType}

Customer Name: ${name}
Phone: ${phone}
Address: ${address}

Additional Details:
${message || "No additional details provided"}
    `;

    const { error } = await resend.emails.send({
      from: 'Hunny AC <onboarding@resend.dev>',
      to: process.env.EMAIL_TO!,
      subject: `New Repair Request from ${name}`,
      text: emailContent
    });

    if (error) throw error;

    console.log("✅ Repair Email Sent");
    return res.json({ success: true });

  } catch (error: any) {
    console.error("🔥 REPAIR EMAIL ERROR:", error);
    return res.status(500).json({
      error: "Failed to send repair request",
      details: error?.message
    });
  }
});

/* ==============================
   BUY AC ROUTE
================================= */

app.post('/api/buy', async (req, res) => {
  try {
    const { name, phone, location, brand, type, tonnage, salePrice, warrantyMonths } = req.body;

    if (!name || !phone || !location) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const emailContent = `
AC PURCHASE REQUEST

Product Details:
Brand: ${brand}
Type: ${type}
Tonnage: ${tonnage} Ton

Customer Details:
Name: ${name}
Phone: ${phone}
Location: ${location}
    `;

    const { error } = await resend.emails.send({
      from: 'Hunny AC <onboarding@resend.dev>',
      to: process.env.EMAIL_TO!,
      subject: `New AC Purchase Request from ${name}`,
      text: emailContent
    });

    if (error) throw error;

    console.log("✅ Buy Email Sent");
    return res.json({ success: true });

  } catch (error: any) {
    console.error("🔥 BUY EMAIL ERROR:", error);
    return res.status(500).json({
      error: "Failed to send purchase request",
      details: error?.message
    });
  }
});

/* ==============================
   SELL (BUY-BACK) ROUTE
================================= */

app.post('/api/sell', async (req, res) => {
  try {
    const { name, phone, location, brand, age, condition } = req.body;

    if (!name || !phone || !location || !brand || !age || !condition) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const emailContent = `
AC SELL-BACK REQUEST

AC Details:
Brand: ${brand}
Age: ${age} Years
Condition: ${condition}

Customer Details:
Name: ${name}
Phone: ${phone}
Location: ${location}
    `;

    const { error } = await resend.emails.send({
      from: 'Hunny AC <onboarding@resend.dev>',
      to: process.env.EMAIL_TO!,
      subject: `New AC Sell Request from ${name}`,
      text: emailContent
    });

    if (error) throw error;

    console.log("✅ Sell Email Sent");
    return res.json({ success: true });

  } catch (error: any) {
    console.error("🔥 SELL EMAIL ERROR:", error);
    return res.status(500).json({
      error: "Failed to send sell request",
      details: error?.message
    });
  }
});

/* ==============================
   SERVER
================================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

app.use((err: any, req: any, res: any, next: any) => {
  console.error("GLOBAL ERROR HANDLER:");
  console.error(err);
  res.status(500).json({
    error: "Server error",
    details: err.message
  });
});