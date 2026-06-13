const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, pin } = req.body;

    const existing = await User.findOne({ username });
    if (existing) return res.status(400).json({ message: 'Username already taken' });

    const hashedPin = await bcrypt.hash(pin, 10);
    const recoveryCode = crypto.randomBytes(6).toString('hex').toUpperCase();
    const hashedRecovery = await bcrypt.hash(recoveryCode, 10);

    const user = new User({
      username,
      pin: hashedPin,
      recoveryCode: hashedRecovery
    });

    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({ token, recoveryCode, message: 'Account created' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, pin } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: 'Invalid username or PIN' });

    const pinMatch = await bcrypt.compare(pin, user.pin);
    if (!pinMatch) return res.status(400).json({ message: 'Invalid username or PIN' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({ token, message: 'Login successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Recovery
router.post('/recover', async (req, res) => {
  try {
    const { username, recoveryCode, newPin } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: 'Invalid username or recovery code' });

    const codeMatch = await bcrypt.compare(recoveryCode.toUpperCase(), user.recoveryCode);
    if (!codeMatch) return res.status(400).json({ message: 'Invalid username or recovery code' });

    user.pin = await bcrypt.hash(newPin, 10);
    await user.save();

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({ token, message: 'PIN reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;