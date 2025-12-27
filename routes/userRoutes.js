const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const authenticate = require('../middlewares/auth');

router.get('/', 
  authenticate(['admin']), 
  UserController.getAllUsers
);

router.get('/:id', 
  authenticate(['admin']), 
  UserController.getUserById
);

module.exports = router;