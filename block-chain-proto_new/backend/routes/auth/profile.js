const express = require('express');
const User = require('../../models/User');
const auth = require('../../middleware/auth');
const { formatUser } = require('./helpers');

module.exports = function registerProfileRoutes(router) {
  router.get('/me', auth, async (req, res) => {
    const user = await User.findById(req.user.id);
    res.json({ user: formatUser(user) });
  });

  router.put('/profile', auth, async (req, res) => {
    try {
      const allowedFields = ['bio', 'avatarUrl', 'username', 'name', 'preferences'];
      const updates = {};

      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      if (req.body.socialLinks) {
        const validSocials = ['x', 'instagram', 'linkedin', 'github', 'website'];
        updates.socialLinks = {};
        for (const key of validSocials) {
          if (req.body.socialLinks[key] !== undefined) {
            updates.socialLinks[key] = req.body.socialLinks[key];
          }
        }
        const currentUser = await User.findById(req.user.id);
        updates.socialLinks = { ...currentUser.socialLinks.toObject(), ...updates.socialLinks };
      }

      if (updates.username) {
        const existing = await User.findOne({ username: updates.username, _id: { $ne: req.user.id } });
        if (existing) {
          return res.status(400).json({ message: 'Username already taken.' });
        }
      }

      const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true });
      res.json({ message: 'Profile updated', user: formatUser(user) });
    } catch (err) {
      console.error('Profile update error:', err);
      res.status(500).json({ message: 'Failed to update profile.' });
    }
  });

  router.get('/profile/:username', async (req, res) => {
    try {
      const user = await User.findOne({ username: req.params.username, isDeleted: false });
      if (!user) {
        return res.status(404).json({ message: 'User not found.' });
      }
      res.json({ user: formatUser(user) });
    } catch (err) {
      res.status(500).json({ message: 'Server error.' });
    }
  });
};
