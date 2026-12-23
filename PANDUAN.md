# Cara memasang (sekali saja, di laptop)

## 1. Firebase
1. Buka https://console.firebase.google.com, buat project baru (paket gratis Spark).
2. Authentication → Sign-in method → aktifkan **Google**.
3. Firestore Database → Create database → mode production.
4. Di tab **Rules**, ganti isinya lalu Publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{dokumen=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

5. Project settings → Your apps → Web (</>) → salin firebaseConfig ke `firebase-config.js`.

## 2. GitHub Pages
1. Buat repository publik di https://github.com, unggah semua file dari folder ini.
2. Settings → Pages → Deploy from a branch → `main` / root.
3. Di Firebase: Authentication → Settings → Authorized domains → tambahkan `NAMAANDA.github.io`.

## 3. Instal
- Android (Chrome): buka alamat GitHub Pages → menu ⋮ → Instal aplikasi.
- iPhone (Safari): Bagikan → Tambah ke Layar Utama.
- Laptop (Chrome/Edge): ikon instal di kolom alamat.

Masuk dengan akun Google yang sama di semua perangkat.
