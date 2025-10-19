const express = require("express");
const router = express.Router();
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const bcrypt = require("bcryptjs");

// REGISTER → Send OTP
router.post("/register", async (req, res) => {
  const { email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("OTP :", otp);

    const newUser = new User({ email, password: hashedPassword, otp });
    await newUser.save();

    await sendEmail(email, "Your OTP Code", `Your OTP is ${otp}`);

    res.json({ message: "OTP sent to email" });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});

// VERIFY OTP
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (user.otp === otp) {
      user.verified = true;
      user.otp = null;
      await user.save();
      res.json({ message: "OTP verified successfully" });
    } else {
      res.status(400).json({ message: "Invalid OTP" });
    }
  } catch (err) {
    res.status(500).json({ message: "Verification failed" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });
    if (!user.verified)
      return res.status(403).json({ message: "Email not verified" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    res.json({ message: "Login successful" });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

module.exports = router;

// const express = require("express");
// const router = express.Router();
// const sendEmail = require("../utils/sendEmail");

// let userStore = {}; // Simple in-memory storage (replace with DB later)

// router.post("/register", async (req, res) => {
//   const { email, password } = req.body;

//   // Generate 6-digit OTP
//   const otp = Math.floor(100000 + Math.random() * 900000).toString();

//   // Save user data temporarily
//   userStore[email] = { password, otp };

//   // Send OTP
//   await sendEmail(email, "Your OTP Code", `Your OTP is ${otp}`);

//   res.json({ message: "OTP sent to your email." });
// });

// router.post("/verify-otp", (req, res) => {
//   const { email, otp } = req.body;

//   const user = userStore[email];
//   if (!user) return res.status(400).json({ message: "User not found" });

//   if (user.otp === otp) {
//     userStore[email].verified = true;
//     res.json({ message: "OTP verified successfully!" });
//   } else {
//     res.status(400).json({ message: "Invalid OTP" });
//   }
// });

// module.exports = router;
