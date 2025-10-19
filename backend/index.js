const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const path = require('path');
const { generateOTP, otpStore, userStore } = require('./otpUtils');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());
app.use(express.static('public')); // Serve frontend files

const PORT = process.env.PORT || 3000;

// Setup Nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Handle registration request - send OTP
app.post('/register', async (req, res) => {
  const { email } = req.body;
  if (userStore[email]) return res.status(400).json({ error: 'User already exists' });

  const otp = generateOTP();
  otpStore[email] = {
    otp,
    purpose: 'register',
    expiresAt: Date.now() + 5 * 60 * 1000
  };

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Registration OTP',
      text: `Your registration OTP is ${otp}`
    });
    res.json({ message: 'OTP sent for registration' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Handle login request - send OTP
app.post('/login', async (req, res) => {
  const { email } = req.body;
  if (!userStore[email]) return res.status(400).json({ error: 'User not found. Please register first.' });

  const otp = generateOTP();
  otpStore[email] = {
    otp,
    purpose: 'login',
    expiresAt: Date.now() + 5 * 60 * 1000
  };

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Login OTP',
      text: `Your login OTP is ${otp}`
    });
    res.json({ message: 'OTP sent for login' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP for registration or login
app.post('/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  const record = otpStore[email];

  if (!record || record.otp !== otp || Date.now() > record.expiresAt)
    return res.status(400).json({ error: 'Invalid or expired OTP' });

  if (record.purpose === 'register') {
    userStore[email] = { registeredAt: new Date() };
    delete otpStore[email];
    return res.json({ message: 'Registration successful' });
  }

  if (record.purpose === 'login') {
    delete otpStore[email];
    return res.json({ message: 'Login successful' });
  }

  res.status(400).json({ error: 'Invalid OTP purpose' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
