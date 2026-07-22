const User = require('../../models/User');
const auth = require('../../middleware/auth');

module.exports = function registerAccountRoutes(router) {
  router.delete('/account', auth, async (req, res) => {
    try {
      await User.findByIdAndUpdate(req.user.id, {
        isDeleted: true,
        deletedAt: new Date(),
        email: `deleted_${req.user.id}@deleted.local`,
      });

      res.json({ message: 'Account deleted successfully.' });
    } catch (err) {
      console.error('Delete account error:', err);
      res.status(500).json({ message: 'Failed to delete account.' });
    }
  });
};
