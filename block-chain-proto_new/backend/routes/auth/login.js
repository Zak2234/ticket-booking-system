const { ethers } = require('ethers');
const User = require('../../models/User');
const { generateToken, formatUser } = require('./helpers');

module.exports = function registerAuthRoutes(router) {
  router.post('/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
      }

      const user = await User.findOne({ email: email.toLowerCase(), isDeleted: false }).select('+password');
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = generateToken(user);

      res.json({
        message: 'Login successful',
        token,
        user: formatUser(user),
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ message: 'Server error during login.' });
    }
  });

  router.post('/wallet-login', async (req, res) => {
    try {
      const { address, signature, message } = req.body;

      if (!address || !signature || !message) {
        return res.status(400).json({ message: 'Address, signature, and message are required.' });
      }

      const recoveredAddress = ethers.verifyMessage(message, signature);

      if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
        return res.status(401).json({ message: 'Signature verification failed.' });
      }

      let user = await User.findOne({
        'wallets.address': address.toLowerCase(),
        isDeleted: false,
      });

      if (!user) {
        user = await User.findOne({
          walletAddress: address.toLowerCase(),
          isDeleted: false,
        });

        if (!user) {
          return res.status(404).json({ message: 'No account linked to this wallet. Please log in with email and link it via settings first.' });
        }
      }

      const token = generateToken(user);
      res.json({
        message: 'Wallet login successful',
        token,
        user: formatUser(user),
      });
    } catch (err) {
      console.error('Wallet login error:', err);
      res.status(500).json({ message: 'Server error during wallet login.' });
    }
  });
};
