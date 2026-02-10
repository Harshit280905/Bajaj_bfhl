const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

const EMAIL = "harshit2094.be23@chitkara.edu.in";

const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  return b === 0 ? a : gcd(b, a % b);
};
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);


app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: EMAIL,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const keys = Object.keys(req.body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: "Request must contain exactly one key",
      });
    }

    const key = keys[0];
    const value = req.body[key];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(value) || value < 0) {
          return res.status(422).json({
            is_success: false,
            error: "Fibonacci input must be a non-negative integer",
          });
        }
        data = [];
        let a = 0, b = 1;
        for (let i = 0; i < value; i++) {
          data.push(a);
          [a, b] = [b, a + b];
        }
        break;

      case "prime":
        if (!Array.isArray(value)) {
          return res.status(422).json({
            is_success: false,
            error: "Prime input must be an array",
          });
        }
        data = value.filter(
          (num) => Number.isInteger(num) && isPrime(num)
        );
        break;

      case "lcm":
        if (!Array.isArray(value) || value.length === 0) {
          return res.status(422).json({
            is_success: false,
            error: "LCM input must be a non-empty array",
          });
        }
        data = value.reduce((acc, curr) => lcm(acc, curr));
        break;

      case "hcf":
        if (!Array.isArray(value) || value.length === 0) {
          return res.status(422).json({
            is_success: false,
            error: "HCF input must be a non-empty array",
          });
        }
        data = value.reduce((acc, curr) => gcd(acc, curr));
        break;

      case "AI":
        if (typeof value !== "string" || value.trim().length === 0) {
          return res.status(422).json({
            is_success: false,
            error: "AI input must be a non-empty string",
          });
        }

        if (!process.env.GEMINI_API_KEY) {
          return res.status(500).json({
            is_success: false,
            error: "AI service not configured",
          });
        }

        try {
          const aiResponse = await axios.post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            {
              contents: [{ parts: [{ text: value }] }],
            },
            {
              params: { key: process.env.GEMINI_API_KEY },
              timeout: 10000
            }
          );

          data =
            aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text
              ?.trim()
              .split(/\s+/)
              .pop()
              .replace(/[^a-zA-Z]/g, "") || "Unknown";
        } catch (aiErr) {
          console.error("Gemini API error:", aiErr.response?.data || aiErr.message);
          return res.status(502).json({
            is_success: false,
            error: "AI service failed to respond",
          });
        }
        break;

      default:
        return res.status(400).json({
          is_success: false,
          error: "Invalid request key",
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      is_success: false,
      error: "Internal server error",
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});