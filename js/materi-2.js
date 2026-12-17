/* Materi tambahan: kimia kelas XI-XII dan fisika kelas XI-XII. Ditambahkan ke daftar milik materi.js */
(function () {
  'use strict';
  const KF = window.KF;
  if (!KF.articles) return;

  const S = {
    bseXI: ['Buku Sekolah Elektronik — Kimia Kelas XI SMA (Budi Utami dkk.)', 'https://mirror.unpad.ac.id/bse/Kurikulum_2006/11_SMA/kelas11_sma_kimia_budi_utami.pdf'],
    rg11: ['Ruangguru — Rangkuman Materi Kimia Kelas 11 (Kurikulum Merdeka)', 'https://www.ruangguru.com/blog/materi-kimia-kelas-11-kurikulum-merdeka'],
    mami: ['Mamikos — Ringkasan Materi Kimia Kelas 10, 11, 12', 'https://mamikos.com/info/ringkasan-materi-kimia-pljr/'],
    qKim: ['Quipper — Daftar topik Kimia', 'https://www.quipper.com/id/blog/kimia-sitemap/'],
    ut: ['Universitas Terbuka — Tinjauan Mata Kuliah Kimia Dasar 1 (PEKI4101)', 'https://pustaka.ut.ac.id/lib/wp-content/uploads/pdfmk/PEKI4101-TM.pdf'],
    uin: ['UIN Mataram — Fisika Umum (gerak, suhu & kalor, getaran, gelombang, listrik)', 'https://press.uinmataram.ac.id/wp-content/uploads/2024/01/7-Fisika-Umum.pdf'],
    sar: ['Buku Sekolah Elektronik — Fisika 2 Kelas XI (Sarwono dkk.)', 'https://ftp.unpad.ac.id/bse/Kurikulum_2006/11_SMA/kelas_2_sma_fisika_sarwono.pdf'],
    bam: ['Buku Sekolah Elektronik — Fisika Kelas XI (Bambang Haryadi)', 'https://ftp.unpad.ac.id/bse/Kurikulum_2006/11_SMA/kelas_2_sma_fisika_bambang_haryadi.pdf'],
    uad: ['Universitas Ahmad Dahlan — Modul Matrikulasi Fisika Dasar', 'https://ie.uad.ac.id/wp-content/uploads/Modul-Matrikulasi-Fisika.pdf'],
    qFis: ['Quipper — Daftar topik Fisika (Hukum Ohm, gerak parabola, gelombang, dll.)', 'https://www.quipper.com/id/blog/fisika-sitemap/']
  };
  const src = (...k) => k.map((x) => S[x]);

  const NEW = [
    /* ------------------------------ KIMIA ------------------------------ */
    {
      id: 'laju-reaksi', sub: 'kimia', title: 'Laju Reaksi', time: 6, sim: ['campuran', 'Amati kecepatan reaksi dan perubahan suhu di simulator campuran'],
      sum: 'Persamaan laju, orde reaksi, teori tumbukan, dan faktor yang mempercepat reaksi.',
      body: `
<h2>Apa itu laju reaksi?</h2>
<p>Laju reaksi menyatakan seberapa cepat pereaksi berkurang atau produk bertambah. Besarnya adalah perubahan konsentrasi per satuan waktu, dengan satuan umum mol/L·s atau M/s.</p>
<div class="formula">v = −Δ[pereaksi] / Δt = +Δ[produk] / Δt</div>
<h2>Persamaan laju dan orde</h2>
<p>Untuk reaksi <code>A + B → produk</code>, laju dinyatakan dengan persamaan:</p>
<div class="formula">v = k · [A]<sup>m</sup> · [B]<sup>n</sup></div>
<p><b>k</b> adalah tetapan laju, sedangkan <b>m</b> dan <b>n</b> adalah orde reaksi. Orde harus ditentukan dari percobaan, bukan dari koefisien persamaan reaksi. Jika konsentrasi A dilipatkan dua dan laju menjadi empat kali, maka orde terhadap A adalah 2, sebab 2<sup>m</sup> = 4.</p>
<table class="tbl"><thead><tr><th>Perubahan konsentrasi</th><th>Laju berubah</th><th>Orde</th></tr></thead><tbody>
<tr><td>dua kali</td><td>tetap</td><td>0</td></tr>
<tr><td>dua kali</td><td>dua kali</td><td>1</td></tr>
<tr><td>dua kali</td><td>empat kali</td><td>2</td></tr></tbody></table>
<h2>Teori tumbukan</h2>
<p>Reaksi terjadi bila partikel bertumbukan dengan <b>energi cukup</b> (minimal sebesar <b>energi aktivasi, E<sub>a</sub></b>) dan dengan <b>arah yang tepat</b>. Hanya tumbukan seperti itu yang disebut tumbukan efektif.</p>
<h2>Faktor yang mempengaruhi laju</h2>
<ul>
<li><b>Konsentrasi</b>: makin pekat, makin sering partikel bertumbukan.</li>
<li><b>Luas permukaan</b>: serbuk bereaksi lebih cepat daripada bongkahan karena lebih banyak partikel yang terbuka.</li>
<li><b>Suhu</b>: partikel bergerak lebih cepat dan lebih banyak yang memiliki energi di atas E<sub>a</sub>. Sebagai aturan kasar, banyak reaksi menjadi dua kali lebih cepat setiap kenaikan suhu 10 °C.</li>
<li><b>Katalis</b>: menyediakan jalur dengan E<sub>a</sub> lebih rendah dan tidak habis bereaksi. Katalis tidak mengubah jumlah produk akhir.</li>
</ul>
<p>Di simulator campuran, bandingkan seberapa cepat gelembung muncul ketika Anda mengubah bahan dan suhu.</p>`,
      src: src('bseXI', 'rg11', 'qKim')
    },
    {
      id: 'kesetimbangan-kimia', sub: 'kimia', title: 'Kesetimbangan Kimia', time: 7, sim: ['titrasi', 'Lihat kesetimbangan asam lemah dan basa pada titrasi'],
      sum: 'Kesetimbangan dinamis, tetapan Kc, asas Le Chatelier, dan contoh proses Haber.',
      body: `
<h2>Reaksi bolak-balik</h2>
<p>Banyak reaksi dapat berlangsung ke dua arah, ditulis dengan tanda <b>⇌</b>. Pada <b>kesetimbangan dinamis</b>, laju reaksi maju sama dengan laju reaksi balik. Reaksi tidak berhenti, tetapi konsentrasi setiap zat tidak lagi berubah.</p>
<h2>Tetapan kesetimbangan</h2>
<p>Untuk reaksi <code>aA + bB ⇌ cC + dD</code>:</p>
<div class="formula">K<sub>c</sub> = [C]<sup>c</sup> [D]<sup>d</sup> / ([A]<sup>a</sup> [B]<sup>b</sup>)</div>
<p>Zat padat dan cairan murni tidak ikut ditulis. Contoh sintesis amonia (proses Haber): <code>N₂ + 3H₂ ⇌ 2NH₃</code> memiliki <code>K<sub>c</sub> = [NH₃]² / ([N₂][H₂]³)</code>. Untuk gas, dapat dipakai K<sub>p</sub> yang disusun dari tekanan parsial.</p>
<p>Jika K besar, kesetimbangan condong ke produk. Jika K kecil, condong ke pereaksi. Bandingkan juga <b>hasil bagi reaksi Q</b> dengan K: bila Q &lt; K, reaksi bergeser ke kanan, dan bila Q &gt; K, bergeser ke kiri.</p>
<h2>Asas Le Chatelier</h2>
<p>Jika kesetimbangan diganggu, sistem bergeser untuk mengurangi gangguan itu.</p>
<table class="tbl"><thead><tr><th>Perubahan</th><th>Arah pergeseran</th></tr></thead><tbody>
<tr><td>Pereaksi ditambah</td><td>ke arah produk</td></tr>
<tr><td>Produk dikurangi</td><td>ke arah produk</td></tr>
<tr><td>Tekanan dinaikkan (volume diperkecil)</td><td>ke sisi dengan jumlah mol gas lebih sedikit</td></tr>
<tr><td>Suhu dinaikkan</td><td>ke arah reaksi endoterm</td></tr>
<tr><td>Katalis ditambahkan</td><td>tidak bergeser, hanya lebih cepat mencapai setimbang</td></tr></tbody></table>
<h2>Contoh: proses Haber</h2>
<p>Pembentukan NH₃ bersifat eksoterm dan mengurangi jumlah mol gas (4 mol menjadi 2 mol). Hasil terbanyak diperoleh pada tekanan tinggi dan suhu rendah. Karena suhu rendah membuat reaksi terlalu lambat, industri memilih kompromi: suhu sekitar 400–500 °C, tekanan ratusan atmosfer, dan katalis besi.</p>`,
      src: src('bseXI', 'rg11', 'qKim')
    },
    {
      id: 'redoks-elektrokimia', sub: 'kimia', title: 'Redoks dan Elektrokimia', time: 8, sim: ['campuran', 'Coba reaksi pergeseran logam (Zn dan CuSO₄) di simulator'],
      sum: 'Bilangan oksidasi, sel Volta, sel elektrolisis, hukum Faraday, dan korosi.',
      body: `
<h2>Oksidasi dan reduksi</h2>
<ul>
<li><b>Oksidasi</b>: melepas elektron, bilangan oksidasi (biloks) naik.</li>
<li><b>Reduksi</b>: menerima elektron, biloks turun.</li>
<li><b>Oksidator</b> mengalami reduksi dan mengoksidasi zat lain. <b>Reduktor</b> mengalami oksidasi.</li>
</ul>
<p>Aturan biloks: unsur bebas = 0; ion tunggal = muatannya; O umumnya −2 (dalam peroksida −1); H umumnya +1; jumlah biloks senyawa netral = 0. Contoh Mn dalam KMnO₄: (+1) + Mn + 4(−2) = 0, sehingga Mn = +7.</p>
<div class="formula">Zn + Cu²⁺ → Zn²⁺ + Cu &nbsp;(Zn dioksidasi: 0 → +2, Cu²⁺ direduksi: +2 → 0)</div>
<h2>Sel Volta</h2>
<p>Sel Volta mengubah reaksi redoks spontan menjadi energi listrik. Pada <b>anode (kutub negatif)</b> terjadi oksidasi, pada <b>katode (kutub positif)</b> terjadi reduksi, dan <b>jembatan garam</b> menjaga muatan larutan tetap seimbang.</p>
<div class="formula">E°<sub>sel</sub> = E°<sub>katode</sub> − E°<sub>anode</sub><br>Zn|Zn²⁺ ‖ Cu²⁺|Cu: E° = (+0,34) − (−0,76) = +1,10 V</div>
<p>Semakin besar E°, semakin kuat zat itu sebagai oksidator. Logam dengan E° kecil (negatif) mudah dioksidasi, itu sebabnya deret keaktifan logam berurutan seperti pada pelajaran pergeseran logam.</p>
<h2>Sel elektrolisis</h2>
<p>Elektrolisis memakai energi listrik untuk memaksa reaksi yang tidak spontan. Di sini <b>katode adalah kutub negatif</b> (reduksi) dan <b>anode kutub positif</b> (oksidasi). Hukum Faraday menghitung massa zat yang mengendap:</p>
<div class="formula">m = (Ar / n) · (i · t / 96.500)</div>
<p>Dengan Ar massa atom relatif, n jumlah elektron per atom, i arus (A), dan t waktu (s). Contoh: arus 2 A selama 965 s membawa 1.930 C, setara 0,02 mol elektron.</p>
<h2>Korosi</h2>
<p>Besi berkarat karena teroksidasi oleh oksigen dengan adanya air. Pencegahan: pengecatan, pelapisan (galvanisasi dengan seng), atau pemasangan logam yang lebih mudah teroksidasi sebagai <b>anode korban</b>, misalnya magnesium.</p>`,
      src: src('rg11', 'mami', 'qKim', 'ut')
    },
    {
      id: 'hidrokarbon', sub: 'kimia', title: 'Hidrokarbon dan Minyak Bumi', time: 6, sim: ['periodik', 'Lihat atom karbon dan hidrogen di tabel periodik'],
      sum: 'Alkana, alkena, alkuna, tata nama, isomer, reaksi pembakaran dan adisi, serta minyak bumi.',
      body: `
<h2>Mengapa karbon istimewa?</h2>
<p>Atom karbon memiliki 4 elektron valensi, sehingga dapat membentuk empat ikatan kovalen dan berikatan dengan sesama karbon membentuk rantai panjang, bercabang, atau cincin. Itu sebabnya senyawa karbon sangat banyak. <b>Hidrokarbon</b> adalah senyawa yang hanya terdiri atas karbon dan hidrogen.</p>
<h2>Tiga golongan utama</h2>
<table class="tbl"><thead><tr><th>Golongan</th><th>Ikatan</th><th>Rumus umum</th><th>Contoh</th></tr></thead><tbody>
<tr><td>Alkana</td><td>tunggal saja (jenuh)</td><td>C<sub>n</sub>H<sub>2n+2</sub></td><td>CH₄ (metana), C₃H₈ (propana)</td></tr>
<tr><td>Alkena</td><td>ada ikatan rangkap dua</td><td>C<sub>n</sub>H<sub>2n</sub></td><td>C₂H₄ (etena)</td></tr>
<tr><td>Alkuna</td><td>ada ikatan rangkap tiga</td><td>C<sub>n</sub>H<sub>2n−2</sub></td><td>C₂H₂ (etuna)</td></tr></tbody></table>
<h2>Tata nama dasar</h2>
<p>Awalan menunjukkan jumlah karbon: 1 met-, 2 et-, 3 prop-, 4 but-, 5 pent-, 6 heks-, 7 hept-, 8 okt-, 9 non-, 10 dek-. Akhiran ditentukan golongannya: <b>-ana</b>, <b>-ena</b>, <b>-una</b>. Untuk rantai bercabang, pilih rantai karbon terpanjang sebagai induk, beri nomor dari ujung yang membuat posisi cabang atau ikatan rangkap paling kecil, lalu sebut cabangnya (misalnya 2-metilpropana).</p>
<p><b>Isomer</b> adalah senyawa dengan rumus molekul sama tetapi struktur berbeda. C₄H₁₀ memiliki dua isomer: butana dan 2-metilpropana.</p>
<h2>Sifat fisik</h2>
<p>Hidrokarbon bersifat nonpolar sehingga tidak larut dalam air. Titik didih naik seiring bertambahnya jumlah karbon (gaya dispersi London makin kuat) dan turun dengan adanya percabangan.</p>
<h2>Reaksi penting</h2>
<ul>
<li><b>Pembakaran sempurna</b>: menghasilkan CO₂ dan H₂O, misalnya <code>CH₄ + 2O₂ → CO₂ + 2H₂O</code>. Bila oksigen kurang, terbentuk CO beracun dan jelaga.</li>
<li><b>Substitusi</b> (alkana): atom H diganti atom lain, misalnya oleh halogen dengan bantuan cahaya.</li>
<li><b>Adisi</b> (alkena dan alkuna): ikatan rangkap terbuka dan menambah atom. Alkena membuat air brom yang berwarna jingga menjadi pudar, sehingga uji ini membedakannya dari alkana.</li>
</ul>
<h2>Minyak bumi</h2>
<p>Minyak mentah adalah campuran hidrokarbon yang dipisahkan lewat <b>distilasi bertingkat</b> berdasarkan titik didih menjadi gas, bensin, nafta, kerosin, solar, dan residu. Mutu bensin dinyatakan dengan <b>bilangan oktan</b>. Pembakaran bahan bakar fosil melepas CO₂, penyebab utama pemanasan global.</p>`,
      src: src('bseXI', 'rg11', 'mami')
    },

    /* ------------------------------ FISIKA ------------------------------ */
    {
      id: 'momentum-impuls', sub: 'fisika', title: 'Momentum, Impuls, dan Tumbukan', time: 6, sim: ['gaya', 'Pelajari gaya yang mengubah gerak di simulator bidang miring'],
      sum: 'Momentum linear, hubungan impuls dan momentum, kekekalan momentum, dan jenis tumbukan.',
      body: `
<h2>Momentum dan impuls</h2>
<p><b>Momentum</b> adalah ukuran sulitnya menghentikan benda yang bergerak. Momentum adalah besaran vektor yang searah dengan kecepatan. <b>Impuls</b> adalah hasil kali gaya dan selang waktu bekerjanya gaya.</p>
<div class="formula">p = m · v &nbsp;&nbsp; (satuan kg·m/s)<br>I = F · Δt = Δp = m·v₂ − m·v₁ &nbsp;&nbsp; (satuan N·s)</div>
<p>Karena I = F · Δt, memperpanjang waktu tumbukan mengurangi gaya yang bekerja. Itu prinsip kerja airbag, matras lompat, dan lutut yang ditekuk saat mendarat.</p>
<h2>Hukum kekekalan momentum</h2>
<p>Jika resultan gaya luar pada suatu sistem nol, jumlah momentum sistem sebelum dan sesudah interaksi sama.</p>
<div class="formula">m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′</div>
<p>Contoh: bola 2 kg bergerak 3 m/s menumbuk bola 1 kg yang diam, lalu keduanya menyatu. Momentum awal 2 × 3 = 6 kg·m/s. Setelah menyatu, massa total 3 kg, sehingga v′ = 6 / 3 = 2 m/s.</p>
<h2>Jenis tumbukan</h2>
<p>Koefisien restitusi <code>e = −(v₂′ − v₁′) / (v₂ − v₁)</code> menyatakan seberapa lenting tumbukan.</p>
<table class="tbl"><thead><tr><th>Jenis</th><th>e</th><th>Momentum</th><th>Energi kinetik</th></tr></thead><tbody>
<tr><td>Lenting sempurna</td><td>1</td><td>kekal</td><td>kekal</td></tr>
<tr><td>Lenting sebagian</td><td>0 &lt; e &lt; 1</td><td>kekal</td><td>berkurang</td></tr>
<tr><td>Tidak lenting sama sekali</td><td>0</td><td>kekal</td><td>berkurang paling banyak (benda menyatu)</td></tr></tbody></table>
<p>Pada semua tumbukan, momentum kekal. Hilangnya energi kinetik berubah menjadi kalor, bunyi, dan deformasi. Gerak roket dan senapan yang menyentak ke belakang adalah contoh kekekalan momentum pada peristiwa melontar.</p>`,
      src: src('sar', 'bam', 'itb')
    },
    {
      id: 'fluida', sub: 'fisika', title: 'Fluida: Tekanan, Archimedes, dan Bernoulli', time: 7, sim: ['gas', 'Bandingkan dengan tekanan gas di simulasi gas ideal'],
      sum: 'Tekanan hidrostatis, hukum Pascal, gaya apung, serta persamaan kontinuitas dan Bernoulli.',
      body: `
<h2>Tekanan hidrostatis</h2>
<p>Tekanan dalam fluida diam bertambah seiring kedalaman:</p>
<div class="formula">P = ρ · g · h &nbsp;&nbsp; (tekanan total: P = P₀ + ρ·g·h)</div>
<p>Dengan ρ massa jenis fluida (air = 1.000 kg/m³), g percepatan gravitasi, dan h kedalaman. Setiap turun sekitar 10 m di air, tekanan bertambah sekitar 1 atm. Tekanan tidak bergantung bentuk wadah.</p>
<h2>Hukum Pascal</h2>
<p>Tekanan yang diberikan pada fluida tertutup diteruskan sama besar ke segala arah. Inilah dasar dongkrak dan rem hidrolik:</p>
<div class="formula">F₁ / A₁ = F₂ / A₂</div>
<p>Piston kecil seluas 10 cm² diberi gaya 50 N akan menghasilkan 1.000 N pada piston seluas 200 cm², dengan jarak gerak piston besar yang lebih kecil.</p>
<h2>Hukum Archimedes</h2>
<p>Benda yang tercelup sebagian atau seluruhnya dalam fluida mendapat gaya ke atas sebesar berat fluida yang dipindahkannya.</p>
<div class="formula">F<sub>A</sub> = ρ<sub>fluida</sub> · g · V<sub>tercelup</sub></div>
<ul>
<li><b>Mengapung</b>: ρ benda &lt; ρ fluida (sebagian tercelup).</li>
<li><b>Melayang</b>: ρ benda = ρ fluida.</li>
<li><b>Tenggelam</b>: ρ benda &gt; ρ fluida.</li>
</ul>
<p>Kapal baja dapat mengapung karena bentuknya berongga sehingga massa jenis rata-ratanya lebih kecil dari air.</p>
<h2>Fluida mengalir</h2>
<p>Untuk fluida ideal, debit tetap: <code>A₁v₁ = A₂v₂</code> (persamaan kontinuitas), sehingga aliran menjadi lebih cepat di bagian pipa yang menyempit. Hukum Bernoulli menyatakan kekekalan energi pada aliran:</p>
<div class="formula">P + ½·ρ·v² + ρ·g·h = konstan</div>
<p>Di tempat yang kecepatan alirannya besar, tekanannya kecil. Itulah penjelasan gaya angkat sayap pesawat, semprotan nyamuk, dan atap rumah yang terangkat saat angin kencang.</p>`,
      src: src('sar', 'bam', 'uin')
    },
    {
      id: 'optik-geometri', sub: 'fisika', title: 'Optik Geometri: Cermin dan Lensa', time: 7, sim: ['gelombang', 'Lihat sifat gelombang yang mendasari cahaya'],
      sum: 'Pemantulan, pembiasan, cermin lengkung, lensa, daya lensa, dan alat optik sederhana.',
      body: `
<h2>Pemantulan cahaya</h2>
<p>Hukum pemantulan: sudut datang sama dengan sudut pantul, dan sinar datang, sinar pantul, serta garis normal berada pada satu bidang. Cermin datar membentuk bayangan maya, tegak, sama besar, dan berjarak sama di belakang cermin.</p>
<h2>Cermin lengkung</h2>
<div class="formula">1/f = 1/s + 1/s′ &nbsp;&nbsp; f = R/2 &nbsp;&nbsp; M = −s′/s</div>
<p>s jarak benda, s′ jarak bayangan, f jarak fokus. Cermin cekung memiliki f positif, cermin cembung f negatif. Bayangan nyata terletak di depan cermin (s′ positif).</p>
<p>Contoh: benda berjarak 20 cm di depan cermin cekung berfokus 10 cm. 1/s′ = 1/10 − 1/20 = 1/20, sehingga s′ = 20 cm dan M = −1. Bayangannya nyata, terbalik, dan sama besar.</p>
<h2>Pembiasan</h2>
<p>Ketika cahaya berpindah medium, kecepatannya berubah sehingga arahnya berbelok. Indeks bias <code>n = c / v</code>, dan hukum Snell:</p>
<div class="formula">n₁ · sin θ₁ = n₂ · sin θ₂</div>
<p>Dari medium renggang ke rapat (udara ke air), cahaya mendekati garis normal. Dari medium rapat ke renggang dengan sudut datang lebih besar dari <b>sudut kritis</b> terjadi <b>pemantulan sempurna</b>, yang dimanfaatkan oleh serat optik dan prisma periskop.</p>
<h2>Lensa</h2>
<p>Rumus lensa tipis sama dengan cermin: <code>1/f = 1/s + 1/s′</code>. Lensa cembung (konvergen) berfokus positif, lensa cekung (divergen) berfokus negatif. Kekuatan lensa:</p>
<div class="formula">P = 1/f &nbsp;(f dalam meter, P dalam dioptri) &nbsp;&nbsp; f = 50 cm → P = 2 dioptri</div>
<h2>Alat optik dan mata</h2>
<p>Pada mata normal bayangan jatuh tepat di retina. <b>Miopia</b> (rabun jauh) dibantu lensa cekung, <b>hipermetropia</b> (rabun dekat) dibantu lensa cembung. Lup, mikroskop, dan teleskop memakai kombinasi lensa untuk memperbesar sudut pandang.</p>`,
      src: src('sar', 'bam', 'qFis')
    },
    {
      id: 'listrik-statis', sub: 'fisika', title: 'Listrik Statis: Muatan, Hukum Coulomb, dan Kapasitor', time: 6, sim: ['listrik', 'Lanjutkan ke rangkaian listrik dinamis'],
      sum: 'Muatan listrik, gaya Coulomb, medan listrik, potensial, dan kapasitor.',
      body: `
<h2>Muatan listrik</h2>
<p>Benda bermuatan karena kelebihan atau kekurangan elektron. Muatan elektron −1,6 × 10⁻¹⁹ C, muatan proton sama besar tetapi positif. <b>Muatan sejenis tolak-menolak, muatan berlainan jenis tarik-menarik.</b> Benda dapat dimuati dengan gesekan, sentuhan (konduksi), atau pengaruh (induksi). Benda yang kehilangan elektron menjadi positif, yang menerima elektron menjadi negatif.</p>
<h2>Hukum Coulomb</h2>
<div class="formula">F = k · q₁ · q₂ / r² &nbsp;&nbsp; k = 9 × 10⁹ N·m²/C²</div>
<p>Gaya sebanding dengan hasil kali muatan dan berbanding terbalik dengan kuadrat jarak. Jika jarak dijadikan dua kali, gaya menjadi seperempat. Contoh: dua muatan 1 μC (10⁻⁶ C) pada jarak 3 cm menghasilkan F = 9 × 10⁹ × 10⁻¹² / (0,03)² = 10 N.</p>
<h2>Medan listrik dan potensial</h2>
<div class="formula">E = F / q = k · Q / r² &nbsp;&nbsp; V = k · Q / r &nbsp;&nbsp; W = q · ΔV</div>
<p>Medan listrik adalah vektor yang arahnya menjauhi muatan positif dan menuju muatan negatif. Potensial listrik adalah besaran skalar, dengan satuan volt (J/C).</p>
<h2>Kapasitor</h2>
<p>Kapasitor menyimpan muatan pada dua keping sejajar yang dipisah isolator.</p>
<div class="formula">C = Q / V &nbsp;&nbsp; W = ½·C·V² &nbsp;&nbsp; (satuan C: farad)</div>
<p>Kapasitor 2 μF yang dihubungkan ke 10 V menyimpan muatan 20 μC. Susunan paralel menjumlahkan kapasitansi (<code>C = C₁ + C₂</code>), sedangkan susunan seri memenuhi <code>1/C = 1/C₁ + 1/C₂</code>, kebalikan dari aturan hambatan.</p>`,
      src: src('uin', 'sar', 'uad')
    }
  ];

  NEW.forEach((a) => { if (!KF.articles.some((x) => x.id === a.id)) KF.articles.push(a); });
  /* urutkan: kimia, fisika, lalu gabungan; urutan di dalam golongan dipertahankan */
  const order = { kimia: 0, fisika: 1, 'kimia-fisika': 2 };
  const sorted = KF.articles.map((a, i) => [a, i]).sort((x, y) => (order[x[0].sub] - order[y[0].sub]) || (x[1] - y[1])).map((p) => p[0]);
  KF.articles.length = 0;
  sorted.forEach((a) => KF.articles.push(a));
})();
