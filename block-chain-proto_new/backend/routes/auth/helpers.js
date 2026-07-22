const jwt = require('jsonwebtoken');

function generateToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    socialLinks: user.socialLinks,
    walletAddress: user.walletAddress,
    wallets: user.wallets,
    preferences: user.preferences,
    createdAt: user.createdAt,
  };
}

module.exports = {
  generateToken,
  formatUser,
};
