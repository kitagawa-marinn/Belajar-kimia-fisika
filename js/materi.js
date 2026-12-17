/* Materi Bacaan — ringkasan ditulis ulang mengikuti topik kurikulum SMA (Kurikulum Merdeka) */
(function () {
  'use strict';
  const KF = window.KF;

  const S = {
    rg10: ['Ruangguru — Rangkuman Materi Kimia Kelas 10 (Kurikulum Merdeka)', 'https://www.ruangguru.com/blog/?p=27472'],
    rg11: ['Ruangguru — Rangkuman Materi Kimia Kelas 11 (Kurikulum Merdeka)', 'https://www.ruangguru.com/blog/materi-kimia-kelas-11-kurikulum-merdeka'],
    bseX: ['Buku Sekolah Elektronik — Kimia 1 Kelas X SMA/MA (Poppy K. Devi dkk.)', 'https://mirror.unpad.ac.id/bse/Kurikulum_2006/10_SMA/Kelas10_kimia_poppy.pdf'],
    bseXI: ['Buku Sekolah Elektronik — Kimia Kelas XI SMA (Budi Utami dkk.)', 'https://mirror.unpad.ac.id/bse/Kurikulum_2006/11_SMA/kelas11_sma_kimia_budi_utami.pdf'],
    kemdik: ['Kemdikbud — Buku Teks Kimia Kelas XI (struktur atom, ikatan kimia)', 'https://static.buku.kemdikbud.go.id/content/pdf/bukuteks/kurikulum21/Kimia-BS-KLS-XI.pdf'],
    ut: ['Universitas Terbuka — Tinjauan Mata Kuliah Kimia Dasar 1 (PEKI4101)', 'https://pustaka.ut.ac.id/lib/wp-content/uploads/pdfmk/PEKI4101-TM.pdf'],
    qAB: ['Quipper — Asam dan Basa', 'https://www.quipper.com/id/blog/mapel/kimia/asam-dan-basa/'],
    qInd: ['Quipper — Indikator Asam Basa', 'https://www.quipper.com/id/blog/mapel/kimia/indikator-asam-basa/'],
    gInd: ['Gramedia — Jenis-Jenis Indikator Asam Basa', 'https://www.gramedia.com/literasi/jenis-jenis-indikator-asam-basa/'],
    mami: ['Mamikos — Ringkasan Materi Kimia Kelas 10, 11, 12', 'https://mamikos.com/info/ringkasan-materi-kimia-pljr/'],
    itb: ['ITB — Diktat Fisika Dasar I (kinematika, gaya, energi)', 'https://fmipa.itb.ac.id/wp-content/uploads/sites/7/2017/12/Diktat-Fisika-Dasar-I.pdf'],
    uin: ['UIN Mataram — Fisika Umum (gerak, suhu & kalor, getaran, gelombang, listrik)', 'https://press.uinmataram.ac.id/wp-content/uploads/2024/01/7-Fisika-Umum.pdf'],
    sar: ['Buku Sekolah Elektronik — Fisika 2 Kelas XI (Sarwono dkk.)', 'https://ftp.unpad.ac.id/bse/Kurikulum_2006/11_SMA/kelas_2_sma_fisika_sarwono.pdf'],
    bam: ['Buku Sekolah Elektronik — Fisika Kelas XI (Bambang Haryadi)', 'https://ftp.unpad.ac.id/bse/Kurikulum_2006/11_SMA/kelas_2_sma_fisika_bambang_haryadi.pdf'],
    uad: ['Universitas Ahmad Dahlan — Modul Matrikulasi Fisika Dasar', 'https://ie.uad.ac.id/wp-content/uploads/Modul-Matrikulasi-Fisika.pdf'],
    qFis: ['Quipper — Daftar topik Fisika (Hukum Ohm, gerak parabola, gelombang, dll.)', 'https://www.quipper.com/id/blog/fisika-sitemap/']
  };

  const ARTICLES = [
    /* ------------------------------ KIMIA ------------------------------ */
    {
      id: 'materi-zat', sub: 'kimia', title: 'Materi dan Perubahannya', time: 5, sim: ['campuran', 'Coba simulator campuran zat'],
      sum: 'Zat murni, campuran, dan perbedaan perubahan fisika dengan perubahan kimia.',
      body: `
<h2>Apa itu materi?</h2>
<p>Materi adalah segala sesuatu yang memiliki massa dan menempati ruang. Materi dikelompokkan menjadi <b>zat murni</b> (unsur dan senyawa) dan <b>campuran</b>.</p>
<ul>
<li><b>Unsur</b>: zat tunggal yang tidak dapat diuraikan lagi dengan cara kimia biasa, misalnya Fe, O₂, dan Au.</li>
<li><b>Senyawa</b>: gabungan dua unsur atau lebih dengan perbandingan massa tetap, misalnya H₂O dan NaCl. Sifatnya berbeda dari unsur penyusunnya.</li>
<li><b>Campuran homogen</b> (larutan): komponennya tak terlihat terpisah, misalnya air garam dan udara.</li>
<li><b>Campuran heterogen</b>: komponennya masih terlihat, misalnya pasir dalam air atau minyak dalam air.</li>
</ul>
<h2>Perubahan fisika dan kimia</h2>
<p>Pada <b>perubahan fisika</b>, hanya bentuk atau wujud yang berubah, sedangkan jenis zatnya tetap (es mencair, gula larut). Pada <b>perubahan kimia</b>, terbentuk zat baru dengan sifat yang berbeda.</p>
<p>Tanda-tanda perubahan kimia yang dapat diamati antara lain:</p>
<ul><li>terbentuk <b>gas</b> (gelembung),</li><li>terbentuk <b>endapan</b>,</li><li><b>perubahan warna</b>,</li><li><b>perubahan suhu</b> (melepas atau menyerap kalor), dan kadang cahaya atau bau.</li></ul>
<div class="formula">Unsur → senyawa → campuran: zat murni dapat dipisah dengan reaksi kimia, campuran dengan cara fisika (saring, sublimasi, kromatografi, distilasi).</div>
<h2>Pemisahan campuran</h2>
<p>Penyaringan memisahkan padatan dari cairan; distilasi memisahkan cairan dengan titik didih berbeda; kromatografi memisahkan zat berdasarkan kelajuan berpindah pada medium; dekantasi dan sentrifugasi memanfaatkan perbedaan massa jenis.</p>`,
      src: ['ut', 'rg10', 'bseX']
    },
    {
      id: 'struktur-atom', sub: 'kimia', title: 'Struktur Atom', time: 6, sim: ['periodik', 'Lihat konfigurasi elektron di tabel periodik'],
      sum: 'Proton, neutron, elektron, nomor atom, nomor massa, isotop, dan konfigurasi elektron.',
      body: `
<h2>Partikel penyusun atom</h2>
<p>Atom terdiri atas <b>inti</b> di pusat (berisi proton bermuatan positif dan neutron tak bermuatan) dan <b>elektron</b> bermuatan negatif yang berada pada kulit-kulit di sekeliling inti.</p>
<ul>
<li><b>Nomor atom (Z)</b> = jumlah proton. Pada atom netral, jumlah elektron sama dengan jumlah proton.</li>
<li><b>Nomor massa (A)</b> = proton + neutron.</li>
<li>Notasi atom: <code><sup>A</sup><sub>Z</sub>X</code>. Jumlah neutron = A − Z.</li>
<li><b>Isotop</b>: atom unsur sama (Z sama) dengan jumlah neutron berbeda, misalnya ¹²C dan ¹⁴C.</li>
<li><b>Ion</b>: atom yang melepas elektron (kation, positif) atau menerima elektron (anion, negatif).</li>
</ul>
<h2>Perkembangan model atom</h2>
<p>Dalton membayangkan atom sebagai bola pejal. Thomson menemukan elektron (model “roti kismis”). Rutherford menunjukkan adanya inti padat. Bohr menjelaskan elektron beredar pada tingkat energi tertentu. Model mekanika kuantum menyatakan elektron berada di <b>orbital</b>, yaitu daerah dengan peluang terbesar menemukan elektron.</p>
<h2>Konfigurasi elektron</h2>
<p>Elektron mengisi orbital dari tingkat energi rendah ke tinggi (asas <b>Aufbau</b>). Satu orbital maksimal berisi dua elektron berspin berlawanan (larangan <b>Pauli</b>), dan orbital sub-kulit yang sama diisi satu-satu dulu sebelum berpasangan (aturan <b>Hund</b>).</p>
<div class="formula">Urutan pengisian: 1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p<br>Kapasitas: s = 2, p = 6, d = 10, f = 14</div>
<p>Contoh: Na (Z = 11) → <code>1s² 2s² 2p⁶ 3s¹</code>, atau <code>[Ne] 3s¹</code>. Elektron di kulit terluar (<b>elektron valensi</b>) menentukan sifat kimia unsur. Cr dan Cu adalah pengecualian terkenal karena subkulit d setengah penuh dan penuh bersifat lebih stabil.</p>`,
      src: ['bseX', 'kemdik', 'rg10', 'ut']
    },
    {
      id: 'tabel-periodik', sub: 'kimia', title: 'Sistem dan Sifat Periodik Unsur', time: 6, sim: ['periodik', 'Buka tabel periodik interaktif'],
      sum: 'Golongan, periode, serta pola jari-jari atom, energi ionisasi, afinitas elektron, dan keelektronegatifan.',
      body: `
<h2>Dasar penyusunan</h2>
<p>Tabel periodik modern disusun berdasarkan <b>kenaikan nomor atom</b>. Lajur vertikal disebut <b>golongan</b> (unsur satu golongan punya jumlah elektron valensi sama dan sifat mirip), sedangkan baris horizontal disebut <b>periode</b> (nomor periode = jumlah kulit terisi).</p>
<ul>
<li>Golongan IA: logam alkali · IIA: alkali tanah · VIIA: halogen · VIIIA: gas mulia.</li>
<li>Blok s (IA–IIA), blok p (IIIA–VIIIA), blok d (logam transisi), blok f (lantanida dan aktinida).</li>
<li>Letak unsur dapat ditentukan dari konfigurasi elektron: kulit terluar → periode, elektron valensi → golongan.</li>
</ul>
<h2>Tren sifat periodik</h2>
<table><thead><tr><th>Sifat</th><th>Dalam satu golongan (atas → bawah)</th><th>Dalam satu periode (kiri → kanan)</th></tr></thead><tbody>
<tr><td>Jari-jari atom</td><td>bertambah (kulit makin banyak)</td><td>berkurang (muatan inti efektif naik)</td></tr>
<tr><td>Energi ionisasi</td><td>berkurang</td><td>cenderung bertambah</td></tr>
<tr><td>Afinitas elektron</td><td>cenderung berkurang</td><td>cenderung makin negatif (lebih mudah menarik elektron)</td></tr>
<tr><td>Keelektronegatifan</td><td>berkurang</td><td>bertambah</td></tr>
<tr><td>Sifat logam</td><td>bertambah</td><td>berkurang</td></tr></tbody></table>
<p>Karena itu unsur di pojok kiri bawah (Cs, Fr) adalah logam paling reaktif, sedangkan di pojok kanan atas (F) adalah nonlogam paling elektronegatif. Gas mulia sangat stabil karena kulit terluarnya sudah penuh.</p>`,
      src: ['bseX', 'rg11', 'ut', 'kemdik']
    },
    {
      id: 'ikatan-kimia', sub: 'kimia', title: 'Ikatan Kimia', time: 6, sim: ['campuran', 'Lihat senyawa ion terbentuk di simulator'],
      sum: 'Ikatan ion, kovalen, kovalen koordinasi, logam, kepolaran, dan gaya antarmolekul.',
      body: `
<h2>Mengapa atom berikatan?</h2>
<p>Atom cenderung mencapai susunan elektron yang stabil seperti gas mulia: <b>duplet</b> (2 elektron, seperti He) atau <b>oktet</b> (8 elektron). Ikatan terbentuk melalui serah-terima atau pemakaian bersama elektron.</p>
<h2>Jenis ikatan</h2>
<ul>
<li><b>Ikatan ion</b>: logam melepas elektron, nonlogam menerimanya, lalu kedua ion saling tarik (NaCl). Senyawa ion berwujud padat kristal, titik leleh tinggi, dan leburan atau larutannya menghantar listrik.</li>
<li><b>Ikatan kovalen</b>: dua atom nonlogam memakai pasangan elektron bersama (H₂O, CO₂, CH₄). Dapat tunggal, rangkap dua, atau rangkap tiga.</li>
<li><b>Kovalen koordinasi</b>: pasangan elektron bersama berasal dari satu atom saja (NH₄⁺).</li>
<li><b>Ikatan logam</b>: kation logam dikelilingi “lautan elektron” yang bebas bergerak, sehingga logam menghantar listrik dan dapat ditempa.</li>
</ul>
<h2>Kepolaran dan gaya antarmolekul</h2>
<p>Jika dua atom berbeda keelektronegatifan, pasangan elektron tertarik lebih kuat ke satu atom sehingga ikatannya <b>polar</b>. Bentuk molekul (teori VSEPR) menentukan apakah molekulnya polar atau nonpolar secara keseluruhan; H₂O polar (bengkok), CO₂ nonpolar (linear).</p>
<p>Gaya antarmolekul dari yang lemah ke kuat: <b>gaya dispersi London</b> &lt; <b>dipol–dipol</b> &lt; <b>ikatan hidrogen</b> (H dengan F, O, N). Itulah sebabnya air memiliki titik didih jauh lebih tinggi daripada H₂S.</p>
<div class="formula">“Sejenis melarutkan sejenis”: zat polar larut dalam pelarut polar, zat nonpolar larut dalam pelarut nonpolar.</div>`,
      src: ['kemdik', 'bseX', 'rg11', 'mami']
    },
    {
      id: 'stoikiometri', sub: 'kimia', title: 'Hukum Dasar Kimia dan Stoikiometri', time: 7, sim: ['campuran', 'Lihat pereaksi pembatas di simulator'],
      sum: 'Hukum Lavoisier dan Proust, konsep mol, massa molar, dan pereaksi pembatas.',
      body: `
<h2>Hukum-hukum dasar</h2>
<ul>
<li><b>Lavoisier (kekekalan massa)</b>: massa zat sebelum dan sesudah reaksi sama.</li>
<li><b>Proust (perbandingan tetap)</b>: perbandingan massa unsur dalam suatu senyawa selalu tetap (air selalu H : O = 1 : 8 berdasarkan massa).</li>
<li><b>Dalton (perbandingan berganda)</b> dan <b>Gay-Lussac (perbandingan volume gas)</b>, serta <b>Avogadro</b>: pada suhu dan tekanan sama, volume gas sebanding dengan jumlah molekulnya.</li>
</ul>
<h2>Konsep mol</h2>
<p>Satu <b>mol</b> adalah 6,02 × 10²³ partikel (tetapan Avogadro). Massa satu mol zat (<b>massa molar</b>, g/mol) secara angka sama dengan Ar atau Mr.</p>
<div class="formula">n = massa / Mr &nbsp;·&nbsp; n = jumlah partikel / 6,02×10²³ &nbsp;·&nbsp; V (STP) = n × 22,4 L<br>M = n / V (mol/L) &nbsp;·&nbsp; M₁V₁ = M₂V₂ (pengenceran)</div>
<h2>Menghitung dengan persamaan reaksi</h2>
<p>Koefisien reaksi menyatakan perbandingan mol. Pada <code>2 H₂ + O₂ → 2 H₂O</code>, 2 mol H₂ bereaksi dengan 1 mol O₂ menghasilkan 2 mol air.</p>
<p><b>Pereaksi pembatas</b> adalah pereaksi yang habis lebih dulu; ia menentukan banyaknya produk. Caranya: bagi mol tiap pereaksi dengan koefisiennya; hasil terkecil adalah pereaksi pembatas. Sisa pereaksi lain disebut pereaksi berlebih. Simulator campuran zat menghitung dengan cara ini setiap kali kamu menuang bahan.</p>`,
      src: ['bseX', 'rg11', 'ut']
    },
    {
      id: 'asam-basa', sub: 'kimia', title: 'Asam, Basa, dan pH', time: 7, sim: ['titrasi', 'Coba titrasi asam–basa'],
      sum: 'Teori asam basa, kekuatan asam, perhitungan pH, indikator, netralisasi, dan titrasi.',
      body: `
<h2>Teori asam basa</h2>
<ul>
<li><b>Arrhenius</b>: asam melepas H⁺ dalam air; basa melepas OH⁻.</li>
<li><b>Brønsted–Lowry</b>: asam adalah donor proton, basa adalah akseptor proton. Dari sini muncul pasangan asam–basa konjugasi (HCl/Cl⁻, NH₄⁺/NH₃).</li>
<li><b>Lewis</b>: asam menerima pasangan elektron, basa memberikannya.</li>
</ul>
<h2>Kekuatan dan pH</h2>
<p><b>Asam kuat</b> (HCl, H₂SO₄, HNO₃) terionisasi sempurna; <b>asam lemah</b> (CH₃COOH) hanya sebagian, dengan tetapan Ka. Hal yang sama berlaku untuk basa kuat (NaOH, KOH) dan basa lemah (NH₃).</p>
<div class="formula">pH = −log [H⁺] &nbsp;·&nbsp; pOH = −log [OH⁻] &nbsp;·&nbsp; pH + pOH = 14 (25 °C)<br>Asam lemah: [H⁺] = √(Ka · Ma) &nbsp;·&nbsp; Basa lemah: [OH⁻] = √(Kb · Mb)</div>
<p>pH &lt; 7 asam, pH = 7 netral, pH &gt; 7 basa. Satu satuan pH berarti perbedaan konsentrasi H⁺ sepuluh kali lipat.</p>
<h2>Indikator</h2>
<p>Indikator adalah asam atau basa organik lemah yang warnanya berbeda dalam bentuk terionisasi dan tak terionisasi, sehingga warnanya berubah pada <b>trayek pH</b> tertentu: fenolftalein (8,2–10; tak berwarna → merah muda), metil merah (4,4–6,2; merah → kuning), bromtimol biru (6,0–7,6; kuning → biru). Ada juga indikator alami seperti kol ungu dan bunga sepatu, serta kertas lakmus dan indikator universal.</p>
<h2>Netralisasi dan titrasi</h2>
<p>Asam + basa → garam + air. Titrasi menentukan konsentrasi suatu larutan dengan menambahkan larutan lain yang konsentrasinya diketahui sampai tercapai <b>titik ekuivalen</b>:</p>
<div class="formula">Ma · Va · (jumlah H⁺) = Mb · Vb · (jumlah OH⁻)</div>
<p>Asam kuat + basa kuat berakhir di pH 7, asam lemah + basa kuat berakhir di pH &gt; 7 (garam bersifat basa), sehingga pilihan indikator harus menyesuaikan.</p>`,
      src: ['qAB', 'qInd', 'gInd', 'bseXI', 'rg11']
    },
    {
      id: 'reaksi-kimia', sub: 'kimia', title: 'Jenis Reaksi Kimia dan Termokimia', time: 6, sim: ['campuran', 'Amati reaksi di simulator'],
      sum: 'Reaksi pengendapan, pembentukan gas, redoks, pergeseran logam, dan perubahan kalor.',
      body: `
<h2>Jenis reaksi dalam larutan</h2>
<ul>
<li><b>Pengendapan</b>: dua larutan membentuk zat sukar larut, misalnya <code>Ag⁺ + Cl⁻ → AgCl↓</code>. Ketentuan kelarutan: hampir semua garam nitrat larut; sebagian besar karbonat dan hidroksida (kecuali alkali) sukar larut; AgCl, BaSO₄, dan PbI₂ mengendap.</li>
<li><b>Pembentukan gas</b>: karbonat atau bikarbonat + asam menghasilkan CO₂; logam aktif + asam menghasilkan H₂.</li>
<li><b>Netralisasi</b>: asam + basa → garam + air.</li>
<li><b>Redoks</b>: ada perpindahan elektron. Oksidasi = melepas elektron (bilangan oksidasi naik), reduksi = menerima elektron (bilangan oksidasi turun).</li>
</ul>
<h2>Deret volta dan reaksi pergeseran</h2>
<p>Logam yang lebih reaktif dapat mendesak ion logam yang kurang reaktif dari larutannya: <code>Zn + Cu²⁺ → Zn²⁺ + Cu</code>. Itu sebabnya warna biru CuSO₄ memudar saat serbuk seng ditambahkan, dan tembaga cokelat kemerahan muncul. Deret sebagian: Li, K, Ba, Ca, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, (H), Cu, Ag, Au.</p>
<h2>Termokimia</h2>
<p>Setiap reaksi disertai perubahan energi. Reaksi <b>eksoterm</b> melepas kalor ke lingkungan (suhu naik, ΔH &lt; 0), reaksi <b>endoterm</b> menyerap kalor (suhu turun, ΔH &gt; 0).</p>
<div class="formula">Q = m · c · ΔT (air: c = 4,18 J/g·°C) &nbsp;·&nbsp; ΔH = −Q / n</div>
<p>Netralisasi asam kuat dengan basa kuat melepas ± 57 kJ per mol air terbentuk, sedangkan soda kue dengan asam menyerap kalor sehingga campuran terasa dingin.</p>
<h2>Katalis dan laju reaksi</h2>
<p>Laju reaksi bertambah karena suhu lebih tinggi, konsentrasi lebih besar, luas permukaan lebih besar, atau adanya katalis. Katalis mempercepat reaksi tanpa habis (contoh: KI pada penguraian H₂O₂).</p>`,
      src: ['bseXI', 'rg11', 'mami']
    },

    /* ------------------------------ FISIKA ------------------------------ */
    {
      id: 'kinematika', sub: 'fisika', title: 'Kinematika: GLB, GLBB, dan Parabola', time: 7, sim: ['proyektil', 'Coba simulasi gerak parabola'],
      sum: 'Posisi, kecepatan, percepatan, gerak lurus, jatuh bebas, dan gerak peluru.',
      body: `
<h2>Besaran gerak</h2>
<p><b>Perpindahan</b> adalah perubahan posisi (vektor), berbeda dari jarak tempuh (skalar). <b>Kecepatan</b> = perpindahan / waktu, <b>percepatan</b> = perubahan kecepatan / waktu.</p>
<h2>Gerak lurus</h2>
<div class="formula">GLB (a = 0): x = x₀ + v·t<br>GLBB: v = v₀ + a·t &nbsp;·&nbsp; x = x₀ + v₀t + ½at² &nbsp;·&nbsp; v² = v₀² + 2a·Δx</div>
<p>Jatuh bebas dan gerak vertikal adalah GLBB dengan a = g ≈ 9,8 m/s² (arah ke bawah). Tanpa hambatan udara, semua benda jatuh dengan percepatan sama, tidak peduli massanya.</p>
<h2>Gerak parabola</h2>
<p>Gerak peluru dapat diuraikan menjadi dua gerak bebas: <b>mendatar (GLB)</b> dan <b>vertikal (GLBB)</b>.</p>
<div class="formula">vₓ = v₀ cos θ (tetap) &nbsp;·&nbsp; v_y = v₀ sin θ − g·t<br>Tinggi maksimum: H = (v₀ sin θ)² / 2g<br>Waktu terbang: T = 2 v₀ sin θ / g<br>Jarak mendatar: R = v₀² sin 2θ / g</div>
<p>Jarak terjauh pada ketinggian awal yang sama diperoleh saat θ = 45°; sudut θ dan (90° − θ) memberi jarak yang sama. Pada simulator, tambahkan hambatan udara untuk melihat bahwa sudut terbaik sedikit di bawah 45° dan jejaknya tak lagi simetris.</p>`,
      src: ['itb', 'uad', 'sar', 'qFis']
    },
    {
      id: 'newton', sub: 'fisika', title: 'Hukum Newton dan Gaya Gesek', time: 7, sim: ['gaya', 'Coba bidang miring dan gaya'],
      sum: 'Tiga hukum Newton, berat dan gaya normal, gesekan statis dan kinetis, bidang miring.',
      body: `
<h2>Tiga hukum Newton</h2>
<ol>
<li><b>Kelembaman</b>: benda tetap diam atau bergerak lurus beraturan jika resultan gaya nol.</li>
<li><b>ΣF = m·a</b>: percepatan sebanding dengan resultan gaya dan berbanding terbalik dengan massa.</li>
<li><b>Aksi–reaksi</b>: jika A mengerjakan gaya pada B, B mengerjakan gaya sama besar dan berlawanan arah pada A (pada benda yang berbeda).</li>
</ol>
<h2>Jenis gaya yang sering muncul</h2>
<ul>
<li><b>Berat</b> W = m·g (arah ke pusat bumi) — berbeda dari massa, yang tetap di mana pun.</li>
<li><b>Gaya normal</b> N: tegak lurus permukaan, menahan benda menembus bidang.</li>
<li><b>Tegangan tali</b> T dan <b>gaya pegas</b> F = k·x.</li>
<li><b>Gaya gesek</b>: melawan gerak atau kecenderungan gerak.</li>
</ul>
<h2>Gesekan</h2>
<div class="formula">Statis: fs ≤ μs · N (menahan benda sampai batas maksimum)<br>Kinetis: fk = μk · N (saat benda sudah bergerak), umumnya μk &lt; μs</div>
<h2>Bidang miring</h2>
<p>Pada sudut θ, berat dipecah menjadi <code>W sin θ</code> (sejajar bidang, menyebabkan meluncur) dan <code>W cos θ</code> (tegak lurus, diimbangi N). Balok mulai meluncur jika <code>tan θ &gt; μs</code>, dan percepatannya <code>a = g (sin θ − μk cos θ)</code>. Perhatikan: massa tidak mempengaruhi percepatan pada bidang miring.</p>`,
      src: ['itb', 'uin', 'uad']
    },
    {
      id: 'usaha-energi', sub: 'fisika', title: 'Usaha dan Energi', time: 6, sim: ['ayunan', 'Lihat pertukaran energi pada ayunan'],
      sum: 'Usaha, energi kinetik dan potensial, kekekalan energi mekanik, serta daya.',
      body: `
<h2>Usaha</h2>
<p>Gaya melakukan usaha jika benda berpindah searah komponen gaya.</p>
<div class="formula">W = F · s · cos θ &nbsp;·&nbsp; satuan joule (J) &nbsp;·&nbsp; Daya P = W / t (watt)</div>
<h2>Energi mekanik</h2>
<ul>
<li><b>Energi kinetik</b>: Ek = ½ m v²</li>
<li><b>Energi potensial gravitasi</b>: Ep = m g h</li>
<li><b>Energi potensial pegas</b>: Ep = ½ k x²</li>
</ul>
<p><b>Teorema usaha–energi</b>: usaha total sama dengan perubahan energi kinetik (W = ΔEk).</p>
<h2>Kekekalan energi</h2>
<p>Bila hanya gaya konservatif (gravitasi, pegas) yang bekerja, energi mekanik total tetap: <code>Ek + Ep = konstan</code>. Pada ayunan bandul, energi potensial terbesar di titik tertinggi dan seluruhnya menjadi energi kinetik di titik terendah. Bila ada gesekan atau hambatan, sebagian energi berubah menjadi kalor, tetapi <b>energi total</b> alam tetap kekal.</p>
<p>Contoh: benda 2 kg jatuh dari ketinggian 5 m tiba di tanah dengan kelajuan <code>v = √(2gh) ≈ 9,9 m/s</code>, tanpa bergantung pada massa.</p>`,
      src: ['itb', 'sar', 'uin']
    },
    {
      id: 'getaran', sub: 'fisika', title: 'Getaran Harmonik Sederhana', time: 5, sim: ['ayunan', 'Coba ayunan dan pegas'],
      sum: 'Periode dan frekuensi, bandul sederhana, sistem pegas–massa, dan energi getaran.',
      body: `
<h2>Besaran getaran</h2>
<p><b>Periode</b> T adalah waktu satu getaran penuh; <b>frekuensi</b> f = 1/T (Hz); <b>amplitudo</b> adalah simpangan maksimum. Pada getaran harmonik sederhana, gaya pemulih sebanding dengan simpangan dan berlawanan arah (<code>F = −k·x</code>).</p>
<div class="formula">Pegas–massa: T = 2π √(m / k)<br>Bandul sederhana (sudut kecil): T = 2π √(L / g)<br>Simpangan: y = A sin(ωt), ω = 2π f</div>
<h2>Apa yang menentukan periode?</h2>
<ul>
<li>Bandul: hanya panjang tali dan percepatan gravitasi. Massa dan amplitudo (sudut kecil) tidak berpengaruh.</li>
<li>Pegas: massa dan kekakuan pegas. Pegas lebih kaku → periode lebih pendek; massa lebih besar → periode lebih panjang.</li>
</ul>
<h2>Energi</h2>
<p>Energi total <code>E = ½ k A²</code> tetap (jika tanpa redaman), bergantian antara energi kinetik dan potensial. Saat melewati titik setimbang, energi seluruhnya kinetik; di simpangan terjauh, seluruhnya potensial. Dengan adanya redaman, amplitudo mengecil secara eksponensial sampai berhenti.</p>`,
      src: ['sar', 'bam', 'uin']
    },
    {
      id: 'gelombang-bunyi', sub: 'fisika', title: 'Gelombang dan Bunyi', time: 6, sim: ['gelombang', 'Coba simulasi gelombang'],
      sum: 'Gelombang transversal dan longitudinal, v = λf, superposisi, gelombang berdiri, dan bunyi.',
      body: `
<h2>Jenis gelombang</h2>
<p>Gelombang memindahkan energi tanpa memindahkan medium. <b>Transversal</b>: arah getar tegak lurus arah rambat (gelombang tali, cahaya). <b>Longitudinal</b>: arah getar sejajar arah rambat (bunyi, gelombang pegas). <b>Gelombang mekanik</b> memerlukan medium; <b>gelombang elektromagnetik</b> tidak.</p>
<div class="formula">v = λ · f = λ / T &nbsp;·&nbsp; y(x,t) = A sin(kx − ωt), k = 2π/λ, ω = 2πf</div>
<h2>Sifat gelombang</h2>
<ul><li><b>Pemantulan</b> (hukum pemantulan; gema pada bunyi)</li><li><b>Pembiasan</b> (perubahan arah saat laju berubah)</li><li><b>Difraksi</b> (pelenturan di celah) dan <b>interferensi</b> (penggabungan)</li></ul>
<h2>Superposisi dan gelombang berdiri</h2>
<p>Dua gelombang yang bertemu dijumlahkan simpangannya. Dua gelombang identik yang berlawanan arah membentuk <b>gelombang berdiri</b> dengan <b>simpul</b> (amplitudo nol) dan <b>perut</b> (amplitudo maksimum), berjarak λ/2 satu sama lain. Dua frekuensi yang hampir sama menghasilkan <b>pelayangan</b> dengan frekuensi |f₁ − f₂|.</p>
<h2>Bunyi</h2>
<p>Cepat rambat bunyi di udara ≈ 340 m/s pada suhu 25 °C dan bertambah seiring suhu. Pada zat padat bunyi merambat lebih cepat. Frekuensi menentukan <b>nada</b>, amplitudo menentukan <b>kenyaringan</b>. Efek Doppler: sumber yang mendekat memberi frekuensi terdengar lebih tinggi.</p>`,
      src: ['uin', 'sar', 'qFis']
    },
    {
      id: 'listrik-dinamis', sub: 'fisika', title: 'Listrik Dinamis dan Hukum Ohm', time: 6, sim: ['listrik', 'Coba rangkaian seri dan paralel'],
      sum: 'Arus, tegangan, hambatan, hukum Ohm, rangkaian seri-paralel, serta daya listrik.',
      body: `
<h2>Besaran listrik</h2>
<ul>
<li><b>Kuat arus I</b> (ampere): muatan yang melewati penampang tiap detik, I = Q / t.</li>
<li><b>Tegangan V</b> (volt): beda potensial, energi per satuan muatan.</li>
<li><b>Hambatan R</b> (ohm): ukuran penghambatan arus. Untuk kawat: <code>R = ρ L / A</code>.</li>
</ul>
<div class="formula">Hukum Ohm: V = I · R &nbsp;·&nbsp; Daya: P = V·I = I²R = V²/R &nbsp;·&nbsp; Energi: W = P·t</div>
<h2>Rangkaian seri dan paralel</h2>
<table><thead><tr><th></th><th>Seri</th><th>Paralel</th></tr></thead><tbody>
<tr><td>Arus</td><td>sama di semua komponen</td><td>terbagi di tiap cabang</td></tr>
<tr><td>Tegangan</td><td>terbagi (V = V₁ + V₂)</td><td>sama di tiap cabang</td></tr>
<tr><td>Hambatan total</td><td>R = R₁ + R₂</td><td>1/R = 1/R₁ + 1/R₂</td></tr>
<tr><td>Jika satu komponen putus</td><td>seluruh rangkaian mati</td><td>cabang lain tetap menyala</td></tr></tbody></table>
<p>Karena itu lampu rumah dipasang paralel: setiap lampu menerima tegangan penuh dan dapat dimatikan sendiri-sendiri. Hukum Kirchhoff menyatakan jumlah arus masuk titik cabang sama dengan jumlah arus keluar (hukum I), dan jumlah beda potensial pada satu loop tertutup sama dengan nol (hukum II).</p>
<p>Contoh: baterai 12 V dengan R₁ = 40 Ω dan R₂ = 60 Ω seri → R total 100 Ω, arus 0,12 A, tegangan R₁ = 4,8 V dan R₂ = 7,2 V.</p>`,
      src: ['uin', 'qFis', 'uad']
    },
    {
      id: 'suhu-kalor-gas', sub: 'fisika', title: 'Suhu, Kalor, dan Gas Ideal', time: 6, sim: ['gas', 'Coba simulasi gas ideal'],
      sum: 'Skala suhu, kalor jenis, perubahan wujud, perpindahan kalor, dan persamaan gas ideal.',
      body: `
<h2>Suhu dan kalor</h2>
<p><b>Suhu</b> menyatakan tingkat panas suatu benda (terkait energi kinetik rata-rata partikel), sedangkan <b>kalor</b> adalah energi yang berpindah karena perbedaan suhu. Skala: Celsius, Fahrenheit, dan Kelvin (<code>T(K) = t(°C) + 273,15</code>).</p>
<div class="formula">Q = m · c · ΔT &nbsp;(kalor jenis c; air = 4.200 J/kg·K)<br>Perubahan wujud: Q = m · L &nbsp;(L = kalor lebur atau kalor uap; suhu tetap selama berubah wujud)<br>Asas Black: kalor dilepas = kalor diterima</div>
<h2>Perpindahan kalor</h2>
<p><b>Konduksi</b> (melalui zat padat tanpa perpindahan partikel), <b>konveksi</b> (aliran fluida), dan <b>radiasi</b> (gelombang elektromagnetik, bisa melewati vakum).</p>
<h2>Gas ideal</h2>
<p>Model gas ideal: partikel sangat kecil, tidak saling tarik, dan tumbukan lenting sempurna. Hubungan keadaan:</p>
<div class="formula">P·V = n·R·T &nbsp;(R = 8,314 J/mol·K = 0,0821 L·atm/mol·K)<br>Boyle (T tetap): P₁V₁ = P₂V₂ &nbsp;·&nbsp; Charles (P tetap): V₁/T₁ = V₂/T₂ &nbsp;·&nbsp; Gay-Lussac (V tetap): P₁/T₁ = P₂/T₂</div>
<p>Teori kinetik: tekanan berasal dari tumbukan partikel dengan dinding, dan energi kinetik rata-rata partikel sebanding dengan suhu mutlak (<code>Ek = 3/2 kT</code>). Suhu harus selalu dalam Kelvin pada rumus gas. Pada keadaan STP (0 °C, 1 atm), 1 mol gas bervolume 22,4 L.</p>`,
      src: ['uin', 'bseXI', 'uad']
    },
    {
      id: 'jembatan', sub: 'kimia-fisika', title: 'Kimia dan Fisika Bertemu: Gas, Energi, dan Kesetimbangan', time: 5, sim: ['gas', 'Buka simulasi gas ideal'],
      sum: 'Bagaimana konsep mol, energi, dan suhu menghubungkan kedua ilmu ini.',
      body: `
<h2>Satu dunia, dua sudut pandang</h2>
<p>Kimia menjelaskan <em>apa</em> yang terjadi pada zat, fisika menjelaskan <em>bagaimana</em> energi dan gerak mengaturnya. Beberapa jembatan penting:</p>
<ul>
<li><b>Mol dan gas</b>: persamaan <code>PV = nRT</code> menghubungkan jumlah zat (kimia) dengan tekanan, volume, dan suhu (fisika). Gas CO₂ yang dihasilkan dari 0,01 mol soda kue menempati ≈ 245 mL pada 25 °C dan 1 atm.</li>
<li><b>Kalor reaksi</b>: perubahan suhu dalam reaksi dihitung dengan <code>Q = m·c·ΔT</code>; ΔH reaksi menentukan seberapa panas atau dingin campuran.</li>
<li><b>Kelistrikan ion</b>: larutan elektrolit menghantar listrik karena ion bergerak; ini dasar baterai dan elektrolisis.</li>
<li><b>Gelombang dan warna</b>: warna larutan (CuSO₄ biru, indikator) muncul karena zat menyerap panjang gelombang cahaya tertentu.</li>
<li><b>Suhu dan laju reaksi</b>: partikel lebih panas bergerak lebih cepat dan lebih sering bertumbukan dengan energi cukup — dasar teori tumbukan.</li>
</ul>
<h2>Latihan berpikir</h2>
<ol>
<li>Di simulasi gas, naikkan suhu dari 300 K ke 1.200 K pada volume tetap. Prediksi: berapa kali tekanan berubah? (Jawab: 4 kali.)</li>
<li>Di simulator campuran, tuang HCl lalu Mg. Mengapa suhu naik sementara pada cuka + soda kue suhu turun?</li>
<li>Gas H₂ yang dihasilkan 0,01 mol Zn: kira-kira berapa mL pada suhu ruang?</li>
</ol>`,
      src: ['ut', 'uin', 'bseXI']
    }
  ];

  const SUBS = { kimia: 'Kimia', fisika: 'Fisika', 'kimia-fisika': 'Kimia dan fisika' };
  const SUB_COL = { kimia: '#d92d3f', fisika: '#3558c4', 'kimia-fisika': '#12968f' };
  const byId = (id) => ARTICLES.find((a) => a.id === id);
  KF.articles = ARTICLES;

  KF.register('materi', {
    title: 'Materi bacaan',
    render(root, param) {
      const art = param && byId(param);
      if (!art) {
        root.innerHTML = `
          <div class="wrap">
            <header class="sim-head">
              <h1>Materi bacaan</h1>
              <p>Ringkasan materi SMA dengan bahasa sederhana, disusun mengikuti topik buku teks dan modul kuliah dasar. Tiap materi terhubung ke simulator yang cocok dan memuat rujukan bacaan lanjutan.</p>
            </header>
            <p style="margin:0 0 14px"><a href="#/video">Lebih suka menonton? Lihat channel YouTube pilihan untuk belajar kimia dan fisika.</a></p>
            <div class="field search" style="max-width:380px;margin:6px 0 0"><label for="q">Cari materi</label><input type="search" id="q" autocomplete="off"></div>
            <div id="lst"></div>
          </div>`;
        const lst = root.querySelector('#lst');
        let q = '';
        const draw = () => {
          const f = ARTICLES.filter((a) => !q || (a.title + ' ' + a.sum).toLowerCase().indexOf(q) >= 0);
          lst.innerHTML = Object.keys(SUBS).map((k) => {
            const items = f.filter((a) => a.sub === k);
            if (!items.length) return '';
            return `<div class="sec-title"><h2>${SUBS[k]}</h2></div>
              <ol class="toc">${items.map((a) => `<li><a href="#/materi/${a.id}" style="--c:${SUB_COL[k]}"><span class="n">${ARTICLES.indexOf(a) + 1}</span><b>${a.title}</b><small>${a.time} menit</small><span class="sm">${a.sum}</span></a></li>`).join('')}</ol>`;
          }).join('') || '<p class="note">Tidak ada materi yang cocok dengan kata itu. Coba kata kunci lain, misalnya "gaya" atau "asam".</p>';
        };
        root.querySelector('#q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
        draw();
        return;
      }
      const idx = ARTICLES.indexOf(art), prev = ARTICLES[idx - 1], next = ARTICLES[idx + 1];
      const r = KF.ramp(art.sim[0]);
      document.title = art.title + ' | KimFis Lab';
      root.innerHTML = `
        <div class="wrap">
          <p class="crumbs"><a href="#/materi">Materi</a>, ${SUBS[art.sub]}</p>
          <article class="article" style="--hue:${r ? r[2] : 'var(--hue)'}">
            <h1>${art.title}</h1>
            <p class="hint" style="margin:0 0 6px;color:var(--ink-2)">${art.time} menit baca</p>
            ${art.body}
            <div class="try"><p>Praktik langsung: ${art.sim[1]}.</p><span style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/${art.sim[0]}" style="background:${r ? r[2] : 'var(--hue)'};color:${r ? r[3] : '#fff'}">Buka simulator</a>${KF.hasQuiz && KF.hasQuiz(art.id) ? `<a class="btn line sm" href="#/kuis/${art.id}">Kuis materi ini</a>` : ''}</span></div>
            <h2>Bacaan lanjutan</h2>
            <ul class="src">${art.src.map((k) => { const s = Array.isArray(k) ? k : S[k]; return `<li><a href="${s[1]}" target="_blank" rel="noopener noreferrer">${s[0]}</a></li>`; }).join('')}</ul>
            <h2>Belajar lewat video</h2>
            <p style="margin:0">Cari penjelasan bergambar tentang topik ini: <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(art.title + ' SMA')}" target="_blank" rel="noopener noreferrer">hasil pencarian YouTube</a>. Daftar channel pilihan ada di halaman <a href="#/video">Video belajar</a>.</p>
            <p style="font-size:.9rem;color:var(--ink-2)">Ringkasan ini ditulis ulang untuk keperluan belajar. Untuk penjelasan dan latihan soal yang lebih lengkap, buka rujukan di atas.</p>
            <nav class="pn" aria-label="Materi lain">${prev ? `<a href="#/materi/${prev.id}">Sebelumnya: ${prev.title}</a>` : '<span></span>'}${next ? `<a href="#/materi/${next.id}" style="text-align:right">Berikutnya: ${next.title}</a>` : ''}</nav>
          </article>
        </div>`;
    }
  });
})();
