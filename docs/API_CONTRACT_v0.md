cd C:\Users\Saifuddin\forum-prb\api; mkdir docs -Force | Out-Null; Set-Content -Path .\docs\API_CONTRACT_v0.md -Encoding UTF8 -Value (Get-Clipboard)
Bisa. Kita bikin **sekali jalan**: kamu **cukup copy-paste SATU BLOK** ini ke PowerShell, lalu enter. Itu akan **menimpa** `docs\API_CONTRACT_v0.md` dengan kontrak lengkap (bukan mengandalkan clipboard yang bisa berubah).

**1x copy-paste saja (satu blok):**

````powershell
cd C:\Users\Saifuddin\forum-prb\api; mkdir docs -Force | Out-Null; @'
---


## 1) Daftar layar FE

### Public

1. **Home / News List**

   * Hero + CTA (Relawan/Donasi, dsb)
   * Highlight berita terbaru
   * Ringkas statistik (opsional)
   * Footer kontak

2. **News Detail**

   * Judul + meta (kategori, tanggal)
   * Konten artikel (rich text)
   * Lampiran (PDF/image/video) terkait artikel
   * Related news

3. **Chat**

   * Panel chat
   * Panel “Sumber yang dipakai” (documents + web links)
   * Tombol “Kirim” + indikator status (searching, indexing, web search)

4. **Search Results**

   * Tab: **Berita** | **Dokumen** | **Web**
   * Filter: tipe (pdf/image/video), tanggal, kategori, wilayah
   * Sorting: relevansi/terbaru

### Admin

1. **Admin Login**
2. **Dashboard**

   * ringkas: total artikel, total dokumen, status indexing, log error
3. **Upload (image/video/pdf)**

   * upload file + metadata (judul, tags, wilayah, tanggal, akses)
4. **Document Library**

   * daftar dokumen, status indexing, preview, delete/disable
5. **Article Editor**

   * create/edit article + attach documents + publish workflow (draft/published)
6. **Settings**

   * site identity (logo, warna, menu)
   * search & chat policy (kapan web search boleh)
   * role management (admin/editor)

---

## 2) User journeys

### Journey A — Admin upload PDF → muncul di library → otomatis terindeks → bisa dipakai Chat

1. Admin login
2. Admin buka **Upload**
3. Pilih file PDF → isi metadata (judul, kategori, tags, wilayah, tanggal) → submit
4. Sistem simpan file ke storage + create record dokumen (status=`uploaded`)
5. Worker indexing jalan otomatis:

   * extract text → chunk → embedding → simpan ke vector index
   * update status `indexed` (atau `failed` + error)
6. Admin buka **Document Library**:

   * dokumen terlihat + badge status (`indexing/indexed/failed`)
7. User buka **Chat** dan tanya:

   * sistem menemukan dokumen itu dan mencantumkan sebagai sumber

### Journey B — User tanya di Chat → lokal search → jika kurang relevan → web search → jawaban + sumber

1. User buka **Chat**
2. User tanya
3. Sistem jalankan **local retrieval** (vector search + optional keyword search)
4. Hitung relevansi (mis: top score + coverage)
5. Jika memenuhi threshold:

   * jawab hanya dari sumber lokal + tampilkan daftar dokumen
6. Jika di bawah threshold:

   * jalankan web search (sesuai policy)
   * gabungkan: lokal + web → jawab
   * tampilkan sumber lokal + web link secara terpisah
7. Simpan chat log + sources ke DB

---

## 3) API contract ringkas

Di bawah ini saya buat endpoint yang minimal tapi lengkap untuk alur di atas. Bentuk payload saya bikin “final shape” (stabil untuk FE).

### Konvensi respons & error global

**Success envelope (disarankan konsisten):**

```json
{ "success": true, "data": {}, "meta": { "request_id": "..." } }
````

**Error envelope:**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": [{ "field": "title", "issue": "required" }]
  },
  "meta": { "request_id": "..." }
}
```

Auth: Bearer JWT di `Authorization: Bearer <token>`
Role: `admin`, `editor`, `viewer` (viewer opsional jika ada user login biasa)

---

# A) Auth / Admin

## 1) POST /api/auth/login

**Request**

```json
{ "email": "admin@site.id", "password": "********" }
```

**Response**

```json
{
  "success": true,
  "data": {
    "access_token": "jwt",
    "user": { "id": "u_1", "name": "Admin", "role": "admin" }
  }
}
```

**Errors**

* 401 INVALID_CREDENTIALS
  **Auth/Role**
* Public

## 2) GET /api/auth/me

**Response**

```json
{ "success": true, "data": { "id":"u_1","name":"Admin","role":"admin" } }
```

**Errors**

* 401 UNAUTHORIZED
  **Auth/Role**
* admin/editor/viewer

---

# B) News / Articles (Public + Admin editor)

## 3) GET /api/news

Query: `q, page, limit, category, sort=latest|relevance`
**Response**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "n_123",
        "title": "Judul Berita",
        "excerpt": "Ringkasan...",
        "cover_image_url": "https://.../img.jpg",
        "category": "penyaluran_bantuan",
        "tags": ["banjir","pidie"],
        "published_at": "2025-12-14T10:00:00Z"
      }
    ],
    "page": 1,
    "limit": 10,
    "total": 120
  }
}
```

**Errors**

* 400 VALIDATION_ERROR
  **Auth/Role**
* Public

## 4) GET /api/news/:id

**Response**

```json
{
  "success": true,
  "data": {
    "id": "n_
```


