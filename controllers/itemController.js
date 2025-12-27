const ItemDeposit = require('../models/ItemDeposit');
const BarcodeGenerator = require('../utils/barcode');
const QRCodeGenerator = require('../utils/qrcode');
const fs = require('fs');
const path = require('path');

class ItemController {
  static async depositItem(req, res) {
    try {
      const {
        item_name,
        item_category,
        item_description,
        owner_name,
        owner_contact,
        deposited_to,
        deposit_note
      } = req.body;

      // Validasi input
      if (!item_name || !owner_name || !deposited_to) {
        return res.status(400).json({ error: 'Required fields missing' });
      }

      // Validasi foto wajib
      if (!req.file) {
        return res.status(400).json({ error: 'Item photo is required' });
      }

      // Generate barcode unik
      const barcodeCode = BarcodeGenerator.generateBarcode();
      
      // Simpan foto
      const itemPhoto = req.file.filename;

      // Simpan item
      const itemId = await ItemDeposit.create({
        item_name,
        item_category,
        item_description,
        item_photo: itemPhoto,
        owner_name,
        owner_contact,
        deposited_to,
        deposit_note,
        created_by: req.user.id,
        barcode_code: barcodeCode
      });

      // Generate QR Code
      const qrCodePath = await QRCodeGenerator.generateQRCode(
        barcodeCode,
        `item-${itemId}`
      );

      const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;

      res.status(201).json({
        message: 'Item deposited successfully',
        item: {
          id: itemId,
          item_name,
          barcode: barcodeCode,
          item_photo_url: `${baseUrl}/uploads/items/${itemPhoto}`,
          qr_code_url: `${baseUrl}/uploads/qrcodes/item-${itemId}.png`
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async takeItem(req, res) {
    try {
      const { barcode } = req.body;

      // Validasi barcode tidak kosong
      if (!barcode || typeof barcode !== 'string') {
        return res.status(400).json({ error: 'Barcode is required' });
      }

      // Sanitasi dan validasi format barcode
      const trimmedBarcode = barcode.trim();
      
      if (trimmedBarcode.length === 0) {
        return res.status(400).json({ error: 'Barcode cannot be empty' });
      }

      // Validasi panjang barcode
      if (trimmedBarcode.length < 3 || trimmedBarcode.length > 100) {
        return res.status(400).json({ error: 'Invalid barcode format' });
      }

      // Validasi karakter barcode (hanya alphanumeric, dash, underscore)
      const barcodePattern = /^[a-zA-Z0-9\-_]+$/;
      if (!barcodePattern.test(trimmedBarcode)) {
        return res.status(400).json({ error: 'Invalid barcode format. Only letters, numbers, dash (-), and underscore (_) are allowed' });
      }

      // Cari item berdasarkan barcode
      const item = await ItemDeposit.findByBarcode(trimmedBarcode);
      
      if (!item) {
        return res.status(404).json({ error: 'Item not found with this barcode' });
      }

      if (item.status === 'taken') {
        return res.status(400).json({ error: 'Item already taken' });
      }

      // Update status menjadi diambil
      const updated = await ItemDeposit.updateStatus(item.id, req.user.id);
      
      if (updated > 0) {
        // Ambil data item yang sudah diupdate
        const updatedItem = await ItemDeposit.findById(item.id);
        
        if (!updatedItem) {
          return res.status(500).json({ error: 'Failed to retrieve updated item' });
        }
        
        const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
        
        res.json({ 
          message: 'Item taken successfully',
          item: {
            ...updatedItem,
            item_photo_url: updatedItem.item_photo ? `${baseUrl}/uploads/items/${updatedItem.item_photo}` : null,
            qr_code_url: updatedItem.barcode_code ? `${baseUrl}/uploads/qrcodes/item-${updatedItem.id}.png` : null
          }
        });
      } else {
        res.status(500).json({ error: 'Failed to update item status' });
      }
    } catch (error) {
      console.error('Error in takeItem:', error);
      res.status(500).json({ error: error.message || 'Internal server error' });
    }
  }

  static async getAllItems(req, res) {
    try {
      const items = await ItemDeposit.findAll();
      const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
      
      // Tambahkan URL foto dan QR code untuk setiap item
      const itemsWithUrls = items.map(item => ({
        ...item,
        item_photo_url: item.item_photo ? `${baseUrl}/uploads/items/${item.item_photo}` : null,
        qr_code_url: item.barcode_code ? `${baseUrl}/uploads/qrcodes/item-${item.id}.png` : null
      }));
      
      res.json(itemsWithUrls);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getItemById(req, res) {
    try {
      const itemId = parseInt(req.params.id);
      
      console.log('Getting item by ID:', itemId);
      
      if (isNaN(itemId) || itemId <= 0) {
        return res.status(400).json({ error: 'Invalid item ID' });
      }

      const item = await ItemDeposit.findById(itemId);
      
      if (!item) {
        console.log('Item not found with ID:', itemId);
        return res.status(404).json({ error: 'Item not found' });
      }
      
      console.log('Item found:', item.id, item.item_name);
      
      const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
      
      // Tambahkan URL foto dan QR code
      const itemWithUrls = {
        ...item,
        item_photo_url: item.item_photo ? `${baseUrl}/uploads/items/${item.item_photo}` : null,
        qr_code_url: item.barcode_code ? `${baseUrl}/uploads/qrcodes/item-${item.id}.png` : null
      };
      
      res.json(itemWithUrls);
    } catch (error) {
      console.error('Error in getItemById:', error);
      res.status(500).json({ error: error.message || 'Failed to get item' });
    }
  }

  static async getItemsByStatus(req, res) {
    try {
      const { status } = req.params;
      const items = await ItemDeposit.findByStatus(status);
      const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
      
      // Tambahkan URL foto dan QR code untuk setiap item
      const itemsWithUrls = items.map(item => ({
        ...item,
        item_photo_url: item.item_photo ? `${baseUrl}/uploads/items/${item.item_photo}` : null,
        qr_code_url: item.barcode_code ? `${baseUrl}/uploads/qrcodes/item-${item.id}.png` : null
      }));
      
      res.json(itemsWithUrls);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async serveItemPhoto(req, res) {
    try {
      const filename = req.params.filename;
      const filepath = path.join(__dirname, '../uploads/items', filename);
      
      console.log('Serving photo:', filename, 'Path:', filepath);
      
      if (fs.existsSync(filepath)) {
        res.setHeader('Content-Type', 'image/jpeg');
        res.sendFile(filepath);
      } else {
        console.log('Photo not found:', filepath);
        res.status(404).json({ error: 'Photo not found' });
      }
    } catch (error) {
      console.error('Error serving photo:', error);
      res.status(500).json({ error: error.message });
    }
  }

  static async serveQRCode(req, res) {
    try {
      const filename = req.params.filename;
      const filepath = path.join(__dirname, '../uploads/qrcodes', filename);
      
      console.log('Serving QR code:', filename, 'Path:', filepath);
      
      if (fs.existsSync(filepath)) {
        res.setHeader('Content-Type', 'image/png');
        res.sendFile(filepath);
      } else {
        console.log('QR Code not found:', filepath);
        res.status(404).json({ error: 'QR Code not found' });
      }
    } catch (error) {
      console.error('Error serving QR code:', error);
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ItemController;