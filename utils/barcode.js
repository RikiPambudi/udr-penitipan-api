const { v4: uuidv4 } = require('uuid');

class BarcodeGenerator {
  static generateBarcode() {
    // Generate unique barcode/QR code value
    return `ITEM-${uuidv4().replace(/-/g, '').substring(0, 12).toUpperCase()}`;
  }

  static validateBarcode(barcode) {
    // Validasi format barcode (contoh: ITEM-XXXXXXXXXXXX)
    const pattern = /^ITEM-[A-Z0-9]{12}$/;
    return pattern.test(barcode);
  }
}

module.exports = BarcodeGenerator;