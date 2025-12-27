# REST API Aplikasi Penitipan Barang

REST API untuk aplikasi penitipan barang dengan fitur upload foto dan validasi barcode menggunakan Express.js dan MySQL.

## Fitur

- ✅ Upload foto barang saat penitipan (wajib)
- ✅ Generate barcode unik untuk setiap barang
- ✅ Generate QR Code dari barcode
- ✅ Validasi barcode saat pengambilan barang
- ✅ Authentication dengan JWT
- ✅ Role-based access control (admin, staff, user)
- ✅ CRUD untuk item penitipan
- ✅ Filter item berdasarkan status

## Teknologi

- **Express.js** - Web framework
- **MySQL2** - Database driver
- **JWT** - Authentication
- **Multer** - File upload
- **QRCode** - QR Code generation
- **bcryptjs** - Password hashing

## Instalasi

1. Install dependencies:
```bash
npm install
```

2. Buat file `.env` dari `.env.example`:
```bash
cp .env.example .env
```

3. Konfigurasi database di file `.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=penitipan
JWT_SECRET=your-super-secret-jwt-key
PORT=3000
API_BASE_URL=http://localhost:3000
```

4. Import database schema:
```bash
mysql -u root -p penitipan < ../penitipan.sql
```

5. Jalankan server:
```bash
# Development
npm run dev

# Production
npm start
```

## Struktur Database

### Tabel `users`
- `id` - Primary key
- `name` - Nama user
- `email` - Email (unique)
- `password_hash` - Password yang di-hash
- `role` - Role user (admin, staff, user)
- `created_at` - Timestamp
- `updated_at` - Timestamp

### Tabel `item_deposits`
- `id` - Primary key
- `item_name` - Nama barang
- `item_category` - Kategori barang
- `item_description` - Deskripsi barang
- `item_photo` - Nama file foto
- `owner_name` - Nama pemilik
- `owner_contact` - Kontak pemilik
- `deposited_to` - Dititipkan kepada
- `deposit_note` - Catatan penitipan
- `status` - Status (deposited, taken)
- `barcode_code` - Kode barcode unik (unique)
- `created_by` - User yang membuat (FK ke users)
- `taken_by` - User yang mengambil (FK ke users)
- `deposited_at` - Waktu penitipan
- `taken_at` - Waktu pengambilan

## API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "staff" // optional: admin, staff, user
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "staff"
  }
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Items (Penitipan Barang)

#### Deposit Item (Menitipkan Barang)
```http
POST /api/items/deposit
Authorization: Bearer <token>
Content-Type: multipart/form-data

item_name: "Laptop"
item_category: "Elektronik"
item_description: "Laptop ASUS"
owner_name: "Jane Doe"
owner_contact: "081234567890"
deposited_to: "Admin"
deposit_note: "Tolong jaga baik-baik"
item_photo: <file> // WAJIB - File gambar
```

Response:
```json
{
  "message": "Item deposited successfully",
  "item": {
    "id": 1,
    "item_name": "Laptop",
    "barcode": "ITEM-ABC123XYZ456",
    "item_photo_url": "http://localhost:3000/uploads/items/item-1234567890.jpg",
    "qr_code_url": "http://localhost:3000/uploads/qrcodes/item-1.png"
  }
}
```

#### Take Item (Mengambil Barang)
```http
POST /api/items/take
Authorization: Bearer <token>
Content-Type: application/json

{
  "barcode": "ITEM-ABC123XYZ456"
}
```

Response:
```json
{
  "message": "Item taken successfully",
  "item": {
    "id": 1,
    "item_name": "Laptop",
    "owner_name": "Jane Doe",
    "status": "taken",
    "taken_at": "2025-12-16T10:30:00.000Z",
    "item_photo_url": "http://localhost:3000/uploads/items/item-1234567890.jpg",
    "qr_code_url": "http://localhost:3000/uploads/qrcodes/item-1.png"
  }
}
```

#### Get All Items
```http
GET /api/items
Authorization: Bearer <token>
```

#### Get Item by ID
```http
GET /api/items/:id
Authorization: Bearer <token>
```

#### Get Items by Status
```http
GET /api/items/status/:status
Authorization: Bearer <token>
```

Status: `deposited` atau `taken`

#### Get Item Photo
```http
GET /api/items/photo/:filename
```

#### Get QR Code
```http
GET /api/items/qrcode/:filename
```

### Users

#### Get All Users (Admin only)
```http
GET /api/users
Authorization: Bearer <token>
```

#### Get User by ID (Admin only)
```http
GET /api/users/:id
Authorization: Bearer <token>
```

## Role Permissions

- **admin**: Akses penuh ke semua endpoint
- **staff**: Bisa deposit dan take item, lihat semua item
- **user**: (belum diimplementasikan, bisa ditambahkan untuk user biasa)

## Error Handling

API mengembalikan error dengan format:
```json
{
  "error": "Error message"
}
```

Status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## File Upload

- Format yang didukung: Image files (jpg, png, gif, dll)
- Ukuran maksimal: 5MB
- File disimpan di: `uploads/items/`
- QR Code disimpan di: `uploads/qrcodes/`

## Barcode Format

Format barcode: `ITEM-XXXXXXXXXXXX` (12 karakter alphanumeric)
Contoh: `ITEM-ABC123XYZ456`

## Testing dengan Postman/Thunder Client

1. Register atau Login untuk mendapatkan token
2. Gunakan token di header Authorization: `Bearer <token>`
3. Untuk upload foto, gunakan form-data dengan key `item_photo`

## Contoh Request dengan cURL

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Deposit Item
```bash
curl -X POST http://localhost:3000/api/items/deposit \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "item_name=Laptop" \
  -F "item_category=Elektronik" \
  -F "owner_name=Jane Doe" \
  -F "deposited_to=Admin" \
  -F "item_photo=@/path/to/image.jpg"
```

### Take Item
```bash
curl -X POST http://localhost:3000/api/items/take \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "barcode": "ITEM-ABC123XYZ456"
  }'
```

## Notes

- Pastikan folder `uploads/items` dan `uploads/qrcodes` ada dan writable
- JWT token berlaku selama 7 hari
- Foto barang wajib diupload saat penitipan
- Barcode harus valid dan unik untuk setiap barang
- Status item hanya bisa diubah dari `deposited` ke `taken` saat pengambilan

