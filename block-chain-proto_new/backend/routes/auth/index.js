const express = require('express');
const router = express.Router();

const registerRoutes = require('./register');
const loginRoutes = require('./login');
const profileRoutes = require('./profile');
const walletRoutes = require('./wallets');
const accountRoutes = require('./account');

registerRoutes(router);
loginRoutes(router);
profileRoutes(router);
walletRoutes(router);
accountRoutes(router);

module.exports = router;
