const express = require('express');
const User = require('../../models/User');
const { generateToken, formatUser } = require('./helpers');

module.exports = function registerAuthRoutes(router) {
  router.post('/register', async (req, res) => {
    try {
      const { name, email, password, role, walletAddress } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required.' });
      }

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: 'An account with this email already exists.' });
      }

      const baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_-]/g, '');
      let username = baseUsername;
      let counter = 1;
      while (await User.findOne({ username })) {
        username = `${baseUsername}${counter}`;
        counter++;
      }

      const validRoles = ['user', 'organizer', 'verifier'];
      const userRole = validRoles.includes(role) ? role : 'user';

      const wallets = [];
      if (walletAddress) {
        wallets.push({ chain: 'ethereum', address: walletAddress.toLowerCase(), isPrimary: true });
      }

      const user = await User.create({
        name,
        username,
        email: email.toLowerCase(),
        password,
        role: userRole,
        walletAddress: walletAddress ? walletAddress.toLowerCase() : '',
        wallets,
      });

      const token = generateToken(user);

      res.status(201).json({
        message: 'Registration successful',
        token,
        user: formatUser(user),
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ message: 'Server error during registration.' });
    }
  });
};
