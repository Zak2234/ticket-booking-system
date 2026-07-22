const User = require('../../models/User');
const auth = require('../../middleware/auth');
const { formatUser } = require('./helpers');

module.exports = function registerWalletRoutes(router) {
  router.put('/wallet', auth, async (req, res) => {
    try {
      const { walletAddress } = req.body;
      if (!walletAddress) {
        return res.status(400).json({ message: 'Wallet address is required.' });
      }

      const addr = walletAddress.toLowerCase();
      const user = await User.findById(req.user.id);
      user.walletAddress = addr;

      const existing = user.wallets.find((w) => w.address === addr && w.chain === 'ethereum');
      if (!existing) {
        user.wallets.push({ chain: 'ethereum', address: addr, isPrimary: true });
      }

      await user.save();

      res.json({
        message: 'Wallet address updated',
        user: formatUser(user),
      });
    } catch (err) {
      console.error('Wallet update error:', err);
      res.status(500).json({ message: 'Server error.' });
    }
  });

  router.post('/wallet/link', auth, async (req, res) => {
    try {
      const { chain, address, signature, message } = req.body;

      if (!chain || !address || !signature || !message) {
        return res.status(400).json({ message: 'chain, address, signature, and message are required.' });
      }

      if (!['ethereum', 'solana'].includes(chain)) {
        return res.status(400).json({ message: 'Invalid chain. Use ethereum or solana.' });
      }

      if (chain === 'ethereum') {
        const { ethers } = require('ethers');
        const recoveredAddress = ethers.verifyMessage(message, signature);
        if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
          return res.status(400).json({ message: 'Signature verification failed.' });
        }
      }

      const user = await User.findById(req.user.id);
      const existing = user.wallets.find((w) => w.address.toLowerCase() === address.toLowerCase() && w.chain === chain);
      if (existing) {
        return res.status(400).json({ message: 'Wallet already linked.' });
      }

      const isPrimary = user.wallets.filter((w) => w.chain === chain).length === 0;
      user.wallets.push({ chain, address: address.toLowerCase(), isPrimary });

      if (chain === 'ethereum' && !user.walletAddress) {
        user.walletAddress = address.toLowerCase();
      }

      await user.save();

      res.json({ message: 'Wallet linked successfully', user: formatUser(user) });
    } catch (err) {
      console.error('Wallet link error:', err);
      res.status(500).json({ message: 'Failed to link wallet.' });
    }
  });

  router.delete('/wallet/unlink', auth, async (req, res) => {
    try {
      const { chain, address } = req.body;
      const user = await User.findById(req.user.id);

      user.wallets = user.wallets.filter(
        (w) => !(w.address.toLowerCase() === address.toLowerCase() && w.chain === chain)
      );

      if (chain === 'ethereum' && user.walletAddress === address.toLowerCase()) {
        const nextEth = user.wallets.find((w) => w.chain === 'ethereum');
        user.walletAddress = nextEth ? nextEth.address : '';
      }

      await user.save();

      res.json({ message: 'Wallet unlinked', user: formatUser(user) });
    } catch (err) {
      console.error('Wallet unlink error:', err);
      res.status(500).json({ message: 'Failed to unlink wallet.' });
    }
  });
};
