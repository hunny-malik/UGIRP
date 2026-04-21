const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Helper AI logic specifically required
const urgencyWords = ['urgent', 'emergency', 'immediate', 'danger', 'critical', 'severe', 'help', 'flood', 'powercut'];
const impactWords = ['blocked', 'broken', 'stopped', 'overflowing', 'dark', 'stray', 'accident', 'waterlogged'];

// Delhi NCR Weights
function getLocationDensity(lat, lng) {
  // Global bounding logic removed as per user request #10. 
  // All locations worldwide get equal base weight now.
  return +5.0; // Standard base priority weight universally.
}

function calculatePriority(text, lat, lng) {
  const textLower = text.toLowerCase();
  
  const urgencyCount = urgencyWords.filter(word => textLower.includes(word)).length;
  const impactCount = impactWords.filter(word => textLower.includes(word)).length;
  const locDensity = getLocationDensity(lat, lng);

  // Deterministic formula heavily weighing the presence of keywords
  // Multipliers boosted based on User Request #5 saying "flood in college" graded low.
  // "flood" = 1 word * 6.5 = 6.5 + 5.0 (base) * 0.3 = 6.5 + 1.5 = 8.0 (HIGH!)
  let score = (urgencyCount * 6.5) + (locDensity * 0.3) + (impactCount * 2.5);
  
  // Scale score realistically
  score = Math.min(Math.max(score, 1.0), 10.0);
  
  let badge = "LOW🟢";
  if (score > 7) {
    badge = "HIGH🔴";
  } else if (score > 4) {
    badge = "MED🟡";
  }

  return { score: parseFloat(score.toFixed(1)), badge };
}

function findCategoryMock(text) {
  const textLower = text.toLowerCase();
  
  const mockCategories = [
    { regex: /flood|water|sewer/i, category: "Water Supply", dept: "DJB" },
    { regex: /road|pothole|traffic/i, category: "Roads", dept: "MCD" },
    { regex: /power|light|electricity/i, category: "Electricity", dept: "BSES" },
    { regex: /garbage|dump|sanitation/i, category: "Sanitation", dept: "MCD" },
    { regex: /dog|animal/i, category: "Animal Control", dept: "MCD" }
  ];

  for (let item of mockCategories) {
    if (item.regex.test(textLower)) {
      return { category: item.category, dept: item.dept };
    }
  }

  // Default
  return { category: "General", dept: "Municipal Corporation" };
}

app.post('/api/analyze', async (req, res) => {
  try {
    const { text, location } = req.body; // location: [lat, lng]
    if (!text || !location) {
      return res.status(400).json({ error: "Text and location are required." });
    }

    const [lat, lng] = location;

    let categoryResult = null;

    // Check if HuggingFace token exists, else use robust mock logic
    const hfToken = process.env.HUGGINGFACE_API_KEY;
    if (hfToken) {
      try {
        // Here we would call HF inference API for zero-shot classification
        // For demonstration purposes or if it fails, we fall back to our mock
        // Removed node-fetch dynamic import to prevent missing module errors during demo.
        // Node v18+ natively supports fetch.
        const response = await fetch(
            "https://api-inference.huggingface.co/models/facebook/bart-large-mnli",
            {
                headers: { Authorization: `Bearer ${hfToken}` },
                method: "POST",
                body: JSON.stringify({
                  inputs: text,
                  parameters: {
                    candidate_labels: ["Water Supply", "Roads", "Electricity", "Sanitation", "Animal Control"]
                  }
                }),
            }
        );
        const result = await response.json();
        
        if (result.labels && result.labels.length > 0) {
           const topCategory = result.labels[0];
           const depts = {
             "Water Supply": "DJB",
             "Roads": "MCD",
             "Electricity": "BSES",
             "Sanitation": "MCD",
             "Animal Control": "MCD"
           };
           categoryResult = { category: topCategory, dept: depts[topCategory] || "MCD" };
        }
      } catch (e) {
        console.error("HF Inference failed, falling back to mock:", e.message);
      }
    }

    if (!categoryResult) {
       categoryResult = findCategoryMock(text);
    }

    const priorityResult = calculatePriority(text, lat, lng);

    return res.json({
      category: categoryResult.category,
      department: categoryResult.dept,
      priority: priorityResult.badge,
      priority_score: priorityResult.score
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post('/api/send-email', async (req, res) => {
  const { to, subject, ticketId, department } = req.body;
  if (!to) return res.status(400).json({ error: "Recipient email is required" });

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD
      }
    });

    const mailOptions = {
      from: `"UGIRP System" <${process.env.SMTP_EMAIL}>`,
      to,
      subject: subject || `UGIRP Ticket ${ticketId} Verified`,
      html: `
        <div style="font-family: Arial, sans-serif; background: #111; color: #fff; padding: 20px; border-radius: 10px;">
          <h2 style="color: #4ade80;">✅ Resolution Protocol Verified</h2>
          <p style="color: #ddd;">Citizen,</p>
          <p style="color: #ddd;">The Global Administrator has officially verified the photographic proof submitted by <strong>${department}</strong> for Ticket <strong>${ticketId}</strong>.</p>
          <div style="background: #222; padding: 15px; border-radius: 8px; font-family: monospace; border-left: 4px solid #f97316; font-size: 14px; margin: 20px 0;">
             STATUS: PENDING_REVIEW<br/><br/>
             ASSIGNMENT CREW: ${department}
          </div>
          <p style="margin-top: 20px; color: #aaa;">Please log into your Citizen Portal to perform your final check and unconditionally release the civic funds.</p>
          <p style="color: #666; font-size: 11px; margin-top: 30px;">This is a secure automated dispatch from the Unified Grievance Intelligence & Resolution Platform (UGIRP).</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    res.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error("Email dispatch failed:", error);
    res.status(500).json({ error: "Email dispatch failed. Did you configure SMTP_EMAIL and SMTP_PASSWORD in .env?" });
  }
});

// Used for local testing easily
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
}

module.exports = app;
