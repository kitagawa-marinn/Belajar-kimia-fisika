# KimFis Lab

Website belajar kimia dan fisika dengan sembilan simulator 3D (HTML, CSS, JavaScript murni, dan three.js r128 yang disertakan di `js/vendor`, tanpa build).

## Isi

**Simulasi kimia**
- Simulator campuran zat: 19 bahan, 25 reaksi (netralisasi, pengendapan, gas, pergeseran logam, kompleks berwarna, katalis); menghitung pereaksi pembatas, pH, suhu, gas, dan endapan.
- Titrasi asam–basa (asam kuat dan lemah) dengan kurva pH dan pilihan indikator.
- Tabel periodik interaktif (118 unsur) dengan konfigurasi elektron.

**Kimia & fisika**
- Gas ideal (PV = nRT) dengan partikel bergerak.

**Simulasi fisika**
- Gerak parabola (gravitasi planet, hambatan udara), ayunan & pegas, bidang miring & gaya, rangkaian listrik seri/paralel, gelombang (transversal, longitudinal, superposisi, berdiri).

**Materi bacaan**
- 22 materi ringkas dan satu materi penghubung, kuis 100+ soal, dan halaman video belajar (Kurikulum Merdeka) dengan rumus, tautan ke simulasi, dan rujukan bacaan lanjutan.

## Struktur

- `js/app.js`: router, pembantu UI, pita navigasi indikator pH.
- `js/kit3d.js`: panggung three.js, bahan kaca dan cairan, label, panah, alat gelas.
- `js/chem-mixer.js`, `titration.js`, `periodic.js`, `gas.js`, `phys-*.js`: satu berkas per simulator.
- `js/home.js` dan `js/materi.js`: beranda dan materi bacaan.

## Menjalankan

Buka `index.html` di browser, atau jalankan server statis:

```bash
python3 -m http.server 8080
```

Lalu buka http://localhost:8080.

## Catatan

Simulasi disederhanakan untuk belajar (konsentrasi 1 M, volume aditif, perubahan suhu perkiraan) dan bukan pengganti praktikum.
