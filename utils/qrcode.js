const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

class QRCodeGenerator {
  static async generateQRCode(text, filename) {
    try {
      const qrDir = 'uploads/qrcodes';
      if (!fs.existsSync(qrDir)) {
        fs.mkdirSync(qrDir, { recursive: true });
      }

      const filepath = path.join(qrDir, filename + '.png');
      await QRCode.toFile(filepath, text, {
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: 300,
        margin: 1
      });

      return filepath;
    } catch (error) {
      throw new Error('Failed to generate QR code');
    }
  }
}

module.exports = QRCodeGenerator;