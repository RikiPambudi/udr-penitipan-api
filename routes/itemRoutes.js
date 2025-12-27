const express = require('express');
const router = express.Router();
const ItemController = require('../controllers/itemController');
const authenticate = require('../middlewares/auth');
const upload = require('../middlewares/upload');

// Deposit item (upload foto + buat barcode)
router.post('/deposit', 
  authenticate(['admin', 'staff']), 
  upload.single('item_photo'),
  ItemController.depositItem
);

// Take item dengan scan barcode
router.post('/take', 
  authenticate(['admin', 'staff']), 
  ItemController.takeItem
);

// Serve item photo (harus sebelum route dinamis)
router.get('/photo/:filename', ItemController.serveItemPhoto);

// Serve QR Code (harus sebelum route dinamis)
router.get('/qrcode/:filename', ItemController.serveQRCode);

// Get items by status (harus sebelum route /:id)
router.get('/status/:status', 
  authenticate(['admin', 'staff']), 
  ItemController.getItemsByStatus
);

// Get semua item
router.get('/', 
  authenticate(['admin', 'staff']), 
  ItemController.getAllItems
);

// Get item by ID (harus di akhir karena catch-all)
router.get('/:id', 
  authenticate(['admin', 'staff']), 
  ItemController.getItemById
);

module.exports = router;