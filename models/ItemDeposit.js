const pool = require('../config/database');

class ItemDeposit {
  static async create(itemData) {
    const [result] = await pool.execute(
      `INSERT INTO item_deposits 
      (item_name, item_category, item_description, item_photo, 
       owner_name, owner_contact, deposited_to, deposit_note,
       status, created_by, barcode_code) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        itemData.item_name,
        itemData.item_category,
        itemData.item_description,
        itemData.item_photo,
        itemData.owner_name,
        itemData.owner_contact,
        itemData.deposited_to,
        itemData.deposit_note,
        'deposited',
        itemData.created_by,
        itemData.barcode_code
      ]
    );
    return result.insertId;
  }

  static async findByBarcode(barcodeCode) {
    const [rows] = await pool.execute(
      'SELECT * FROM item_deposits WHERE barcode_code = ?',
      [barcodeCode]
    );
    return rows[0];
  }

  static async updateStatus(id, userId) {
    const [result] = await pool.execute(
      'UPDATE item_deposits SET status = "taken", taken_by = ?, taken_at = CURRENT_TIMESTAMP WHERE id = ?',
      [userId, id]
    );
    return result.affectedRows;
  }

  static async findAll() {
    const [rows] = await pool.execute(
      `SELECT 
        i.*,
        u1.name as created_by_name,
        u2.name as taken_by_name
      FROM item_deposits i
      LEFT JOIN users u1 ON i.created_by = u1.id
      LEFT JOIN users u2 ON i.taken_by = u2.id
      ORDER BY i.deposited_at DESC`
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT 
        i.*,
        u1.name as created_by_name,
        u2.name as taken_by_name
      FROM item_deposits i
      LEFT JOIN users u1 ON i.created_by = u1.id
      LEFT JOIN users u2 ON i.taken_by = u2.id
      WHERE i.id = ?`,
      [id]
    );
    return rows[0];
  }

  static async findByStatus(status) {
    const [rows] = await pool.execute(
      `SELECT * FROM item_deposits WHERE status = ? ORDER BY deposited_at DESC`,
      [status]
    );
    return rows;
  }
}

module.exports = ItemDeposit;