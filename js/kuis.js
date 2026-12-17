/* Kuis pilihan ganda per topik materi. Format soal: [topik, pertanyaan, jawaban benar, [tiga pengecoh], pembahasan] */
(function () {
  'use strict';
  const KF = window.KF;

  const Q = [
    /* ---- materi dan perubahannya ---- */
    ['materi-zat', 'Manakah yang termasuk perubahan kimia?', 'Besi berkarat', ['Es mencair', 'Gula larut dalam air', 'Kapur barus menyublim'], 'Karat adalah zat baru (besi oksida) dengan sifat berbeda dari besi. Tiga lainnya hanya mengubah wujud atau penyebaran zat.'],
    ['materi-zat', 'Air garam termasuk ...', 'campuran homogen', ['senyawa', 'unsur', 'campuran heterogen'], 'Garam larut merata sehingga komponennya tidak terlihat terpisah. Itu ciri campuran homogen (larutan).'],
    ['materi-zat', 'Pasir yang tercampur air paling tepat dipisahkan dengan ...', 'penyaringan', ['distilasi', 'kromatografi', 'sublimasi'], 'Padatan yang tidak larut dipisahkan dari cairan dengan penyaringan.'],
    ['materi-zat', 'Manakah yang BUKAN tanda terjadinya reaksi kimia?', 'Zat dihancurkan menjadi serbuk', ['Terbentuk endapan', 'Muncul gelembung gas', 'Warna baru muncul disertai perubahan suhu'], 'Menghancurkan zat hanya mengubah ukuran. Zat baru tidak terbentuk.'],

    /* ---- struktur atom ---- */
    ['struktur-atom', 'Atom natrium dengan nomor atom 11 dan nomor massa 23 memiliki berapa neutron?', '12', ['11', '23', '34'], 'Neutron = A − Z = 23 − 11 = 12.'],
    ['struktur-atom', 'Isotop adalah atom-atom yang ...', 'nomor atomnya sama tetapi jumlah neutronnya berbeda', ['nomor massanya sama tetapi nomor atomnya berbeda', 'jumlah elektronnya berbeda tetapi jumlah protonnya sama', 'nomor atomnya berbeda dan jumlah neutronnya sama'], 'Isotop adalah unsur yang sama (Z sama) dengan jumlah neutron berbeda, misalnya ¹²C dan ¹⁴C.'],
    ['struktur-atom', 'Atom klor (Z = 17) memiliki berapa elektron valensi?', '7', ['5', '6', '8'], 'Konfigurasi elektron Cl adalah 2, 8, 7. Kulit terluar berisi 7 elektron.'],
    ['struktur-atom', 'Ion Mg²⁺ (Z = 12) memiliki berapa elektron?', '10', ['12', '14', '2'], 'Atom Mg netral punya 12 elektron. Membentuk ion 2+ berarti melepas 2 elektron, sehingga tersisa 10.'],

    /* ---- sistem periodik ---- */
    ['tabel-periodik', 'Natrium (Z = 11) terletak pada ...', 'golongan IA, periode 3', ['golongan IIA, periode 3', 'golongan IA, periode 2', 'golongan VIIA, periode 3'], 'Konfigurasi Na adalah 2, 8, 1. Tiga kulit berarti periode 3, satu elektron valensi berarti golongan IA.'],
    ['tabel-periodik', 'Dalam satu periode, dari kiri ke kanan jari-jari atom umumnya ...', 'semakin kecil', ['semakin besar', 'tetap', 'berubah acak'], 'Jumlah kulit tetap, tetapi muatan inti bertambah sehingga elektron ditarik lebih kuat.'],
    ['tabel-periodik', 'Unsur dengan keelektronegatifan terbesar adalah ...', 'fluorin', ['klorin', 'oksigen', 'natrium'], 'Fluorin berada di kanan atas tabel periodik (di luar gas mulia), sehingga paling kuat menarik elektron.'],
    ['tabel-periodik', 'Manakah yang tergolong gas mulia?', 'neon', ['natrium', 'klorin', 'nitrogen'], 'Gas mulia (golongan VIIIA) adalah He, Ne, Ar, Kr, Xe, dan Rn. Kulit terluarnya penuh sehingga sangat stabil.'],

    /* ---- ikatan kimia ---- */
    ['ikatan-kimia', 'Ikatan antara Na dan Cl pada NaCl adalah ikatan ...', 'ion', ['kovalen nonpolar', 'kovalen polar', 'logam'], 'Na melepas elektron dan Cl menerimanya. Ion berlawanan muatan saling tarik.'],
    ['ikatan-kimia', 'Antara dua atom oksigen dalam molekul O₂ terdapat ikatan ...', 'kovalen rangkap dua', ['ion', 'kovalen tunggal', 'logam'], 'Setiap atom O butuh 2 elektron lagi, sehingga keduanya menggunakan bersama 2 pasang elektron (O=O).'],
    ['ikatan-kimia', 'Titik didih air jauh lebih tinggi daripada H₂S karena molekul air membentuk ...', 'ikatan hidrogen', ['ikatan ion', 'ikatan logam', 'massa molekul yang lebih besar'], 'Massa molekul H₂S justru lebih besar. Perbedaannya ada pada ikatan hidrogen antarmolekul air yang kuat.'],
    ['ikatan-kimia', 'Senyawa ion dapat menghantarkan listrik ketika ...', 'dilelehkan atau dilarutkan dalam air', ['berwujud padat', 'berbentuk kristal', 'didinginkan'], 'Hantaran listrik membutuhkan ion yang bebas bergerak. Dalam kristal padat, ion terkunci pada tempatnya.'],

    /* ---- stoikiometri ---- */
    ['stoikiometri', 'Dengan Ar C = 12 dan O = 16, berapa massa 2 mol CO₂?', '88 g', ['44 g', '66 g', '22 g'], 'Mr CO₂ = 12 + 2 × 16 = 44, sehingga massa = 2 × 44 = 88 g.'],
    ['stoikiometri', 'Pada keadaan STP, volume 0,5 mol gas adalah ...', '11,2 L', ['22,4 L', '5,6 L', '44,8 L'], 'Pada STP 1 mol gas bervolume 22,4 L, jadi 0,5 mol bervolume 11,2 L.'],
    ['stoikiometri', 'Pada reaksi 2H₂ + O₂ → 2H₂O, berapa mol O₂ yang dibutuhkan untuk menghabiskan 4 mol H₂?', '2 mol', ['1 mol', '4 mol', '8 mol'], 'Perbandingan mol H₂ : O₂ = 2 : 1, jadi 4 mol H₂ butuh 2 mol O₂.'],
    ['stoikiometri', 'Pereaksi pembatas adalah pereaksi yang ...', 'habis lebih dulu dan menentukan jumlah hasil reaksi', ['jumlahnya paling banyak', 'tersisa setelah reaksi selesai', 'mempercepat reaksi tanpa ikut bereaksi'], 'Reaksi berhenti ketika pereaksi pembatas habis. Jumlah produk dihitung dari pereaksi ini.'],

    /* ---- asam, basa, dan pH ---- */
    ['asam-basa', 'Berapa pH larutan HCl 0,01 M?', '2', ['1', '3', '12'], 'HCl asam kuat, [H⁺] = 0,01 = 10⁻² M, sehingga pH = 2.'],
    ['asam-basa', 'Larutan dengan pH 9 memiliki pOH ...', '5', ['9', '7', '14'], 'pH + pOH = 14, jadi pOH = 14 − 9 = 5.'],
    ['asam-basa', 'Fenolftalein (trayek pH 8,2 sampai 10) dalam larutan NaOH akan berwarna ...', 'merah muda', ['tak berwarna', 'kuning', 'biru'], 'Di atas pH 10, fenolftalein berada dalam bentuk basa yang berwarna merah muda.'],
    ['asam-basa', 'Pada titrasi asam kuat dengan basa kuat, pH di titik ekuivalen (25 °C) adalah ...', '7', ['kurang dari 7', 'lebih dari 7', '14'], 'Garam yang terbentuk tidak terhidrolisis, sehingga larutan netral.'],
    ['asam-basa', 'Larutan pH 3 memiliki konsentrasi H⁺ berapa kali lipat larutan pH 4?', '10 kali', ['2 kali', '3 kali', '100 kali'], 'Setiap selisih satu satuan pH berarti perbedaan konsentrasi H⁺ sepuluh kali.'],

    /* ---- reaksi kimia ---- */
    ['reaksi-kimia', 'Gas apa yang timbul ketika logam magnesium dimasukkan ke larutan HCl?', 'hidrogen', ['oksigen', 'karbon dioksida', 'klorin'], 'Mg + 2HCl → MgCl₂ + H₂. Logam yang lebih reaktif dari H mendesak H dari asam.'],
    ['reaksi-kimia', 'Reaksi eksoterm ditandai dengan ...', 'kalor dilepas dan suhu sekitar naik', ['kalor diserap dan suhu sekitar turun', 'tidak ada perubahan kalor', 'ΔH bernilai positif'], 'Reaksi eksoterm melepas kalor ke lingkungan sehingga ΔH negatif.'],
    ['reaksi-kimia', 'Gas yang muncul ketika cuka dicampur soda kue adalah ...', 'karbon dioksida', ['hidrogen', 'oksigen', 'amonia'], 'Asam asetat bereaksi dengan NaHCO₃ menghasilkan H₂CO₃ yang terurai menjadi CO₂ dan air.'],
    ['reaksi-kimia', 'Endapan apa yang terbentuk ketika larutan AgNO₃ dicampur larutan NaCl?', 'AgCl (putih)', ['NaNO₃', 'Ag (perak logam)', 'Cl₂'], 'Semua garam nitrat larut, tetapi AgCl sukar larut sehingga mengendap sebagai padatan putih.'],

    /* ---- kinematika ---- */
    ['kinematika', 'Mobil melaju 72 km/jam. Kecepatannya dalam m/s adalah ...', '20 m/s', ['7,2 m/s', '36 m/s', '72 m/s'], '72 km/jam = 72 × 1000 m / 3600 s = 20 m/s.'],
    ['kinematika', 'Benda mulai dari diam dan dipercepat 2 m/s² selama 5 s. Kecepatan akhirnya adalah ...', '10 m/s', ['5 m/s', '7 m/s', '25 m/s'], 'v = v₀ + a·t = 0 + 2 × 5 = 10 m/s.'],
    ['kinematika', 'Tanpa hambatan udara, jangkauan horizontal terjauh dicapai pada sudut elevasi ...', '45°', ['30°', '60°', '90°'], 'Jangkauan sebanding dengan sin 2θ, yang bernilai maksimum saat θ = 45°. Coba di simulator gerak parabola.'],
    ['kinematika', 'Pada titik tertinggi lintasan parabola, komponen kecepatan vertikal benda ...', 'sama dengan nol', ['maksimum', 'sama dengan kecepatan awal', 'berubah arah mendatar'], 'Di puncak, benda berhenti naik tetapi belum turun, sehingga vy = 0. Komponen horizontal tetap.'],
    ['kinematika', 'Benda dijatuhkan dari ketinggian 20 m (g = 10 m/s²). Waktu sampai ke tanah adalah ...', '2 s', ['1 s', '4 s', '√2 s'], 'h = ½·g·t² → 20 = 5t² → t² = 4 → t = 2 s.'],

    /* ---- hukum Newton ---- */
    ['newton', 'Balok 5 kg didorong gaya 20 N di lantai tanpa gesekan. Percepatannya adalah ...', '4 m/s²', ['0,25 m/s²', '15 m/s²', '100 m/s²'], 'a = F / m = 20 / 5 = 4 m/s².'],
    ['newton', 'Gaya aksi dan reaksi pada hukum III Newton ...', 'bekerja pada dua benda yang berbeda', ['bekerja pada benda yang sama', 'memiliki besar yang berbeda', 'memiliki arah yang sama'], 'Karena bekerja pada benda berbeda, gaya aksi dan reaksi tidak saling meniadakan.'],
    ['newton', 'Balok 10 kg meluncur di lantai datar dengan μk = 0,2 (g = 10 m/s²). Gaya gesek kinetiknya adalah ...', '20 N', ['2 N', '10 N', '200 N'], 'N = m·g = 100 N, sehingga fk = μk·N = 0,2 × 100 = 20 N.'],
    ['newton', 'Balok 2 kg berada di bidang miring licin dengan sudut 30° (g = 10 m/s²). Komponen berat sejajar bidang adalah ...', '10 N', ['20 N', '17,3 N', '5 N'], 'W∥ = m·g·sin θ = 2 × 10 × 0,5 = 10 N.'],
    ['newton', 'Hukum I Newton menyatakan bahwa benda cenderung ...', 'mempertahankan keadaan geraknya bila resultan gaya nol', ['bergerak makin cepat bila diberi gaya kecil', 'berhenti bila tidak didorong', 'jatuh dengan percepatan yang sama dengan massanya'], 'Inilah sifat kelembaman: benda diam tetap diam dan benda bergerak lurus beraturan tetap demikian.'],

    /* ---- usaha dan energi ---- */
    ['usaha-energi', 'Gaya 10 N menggeser benda 5 m searah gaya. Usaha yang dilakukan adalah ...', '50 J', ['2 J', '15 J', '500 J'], 'W = F · s = 10 × 5 = 50 J.'],
    ['usaha-energi', 'Energi kinetik benda 2 kg yang bergerak 3 m/s adalah ...', '9 J', ['6 J', '3 J', '18 J'], 'Ek = ½·m·v² = ½ × 2 × 9 = 9 J.'],
    ['usaha-energi', 'Energi potensial benda 5 kg pada ketinggian 4 m (g = 10 m/s²) adalah ...', '200 J', ['20 J', '40 J', '50 J'], 'Ep = m·g·h = 5 × 10 × 4 = 200 J.'],
    ['usaha-energi', 'Benda dijatuhkan dari ketinggian 5 m (g = 10 m/s², tanpa hambatan). Kecepatan tepat sebelum tanah adalah ...', '10 m/s', ['5 m/s', '25 m/s', '50 m/s'], 'Ep berubah menjadi Ek: m·g·h = ½·m·v², sehingga v = √(2gh) = √100 = 10 m/s.'],

    /* ---- getaran ---- */
    ['getaran', 'Panjang tali bandul diperbesar 4 kali. Periodenya menjadi ...', '2 kali semula', ['4 kali semula', '½ kali semula', 'tetap'], 'T = 2π√(L/g), jadi T sebanding dengan √L. Panjang 4 kali berarti periode √4 = 2 kali.'],
    ['getaran', 'Getaran berfrekuensi 5 Hz memiliki periode ...', '0,2 s', ['5 s', '0,5 s', '2 s'], 'T = 1 / f = 1 / 5 = 0,2 s.'],
    ['getaran', 'Periode ayunan sederhana (simpangan kecil) tidak bergantung pada ...', 'massa beban', ['panjang tali', 'percepatan gravitasi', 'tidak ada, semuanya berpengaruh'], 'Rumus T = 2π√(L/g) tidak memuat massa. Buktikan dengan mengganti massa di simulator ayunan.'],
    ['getaran', 'Pada ayunan, kecepatan beban paling besar ketika berada di ...', 'titik terendah (titik setimbang)', ['simpangan terjauh', 'setengah simpangan maksimum', 'titik mana pun sama'], 'Di titik terendah, seluruh energi potensial berubah menjadi energi kinetik.'],

    /* ---- gelombang dan bunyi ---- */
    ['gelombang-bunyi', 'Gelombang dengan panjang 0,5 m dan frekuensi 10 Hz memiliki cepat rambat ...', '5 m/s', ['20 m/s', '0,05 m/s', '10,5 m/s'], 'v = λ · f = 0,5 × 10 = 5 m/s.'],
    ['gelombang-bunyi', 'Bunyi di udara adalah gelombang ...', 'longitudinal', ['transversal', 'elektromagnetik', 'permukaan'], 'Partikel udara bergetar sejajar arah rambat, membentuk rapatan dan renggangan.'],
    ['gelombang-bunyi', 'Bunyi tidak dapat merambat di ...', 'ruang hampa', ['air', 'baja', 'udara'], 'Gelombang bunyi memerlukan medium. Di ruang hampa tidak ada partikel untuk bergetar.'],
    ['gelombang-bunyi', 'Pada gelombang berdiri dengan panjang gelombang 4 m, jarak dua simpul berurutan adalah ...', '2 m', ['1 m', '4 m', '8 m'], 'Jarak simpul ke simpul berurutan adalah setengah panjang gelombang: ½ × 4 = 2 m.'],

    /* ---- listrik dinamis ---- */
    ['listrik-dinamis', 'Baterai 12 V dihubungkan ke hambatan 4 Ω. Arus yang mengalir adalah ...', '3 A', ['48 A', '0,33 A', '8 A'], 'I = V / R = 12 / 4 = 3 A.'],
    ['listrik-dinamis', 'Hambatan 20 Ω dan 30 Ω disusun seri. Hambatan totalnya adalah ...', '50 Ω', ['12 Ω', '25 Ω', '600 Ω'], 'Pada susunan seri, hambatan dijumlahkan: 20 + 30 = 50 Ω.'],
    ['listrik-dinamis', 'Hambatan 6 Ω dan 3 Ω disusun paralel. Hambatan totalnya adalah ...', '2 Ω', ['9 Ω', '4,5 Ω', '18 Ω'], '1/R = 1/6 + 1/3 = 3/6, sehingga R = 2 Ω. Hasil paralel selalu lebih kecil dari hambatan terkecil.'],
    ['listrik-dinamis', 'Alat bertegangan 12 V dialiri arus 2 A. Daya listriknya adalah ...', '24 W', ['6 W', '10 W', '144 W'], 'P = V · I = 12 × 2 = 24 W.'],
    ['listrik-dinamis', 'Pada rangkaian seri, besaran yang sama di setiap komponen adalah ...', 'kuat arus', ['tegangan', 'hambatan', 'daya'], 'Muatan tidak punya jalur lain, sehingga arus yang melewati setiap komponen sama besar. Tegangan yang terbagi.'],

    /* ---- suhu, kalor, dan gas ideal ---- */
    ['suhu-kalor-gas', 'Suhu 27 °C sama dengan ...', '300 K', ['246 K', '273 K', '327 K'], 'T(K) = t(°C) + 273 = 27 + 273 = 300 K.'],
    ['suhu-kalor-gas', 'Berapa kalor yang diperlukan untuk menaikkan suhu 2 kg air sebesar 10 °C? (c air = 4.200 J/kg·K)', '84.000 J', ['8.400 J', '42.000 J', '840.000 J'], 'Q = m · c · ΔT = 2 × 4.200 × 10 = 84.000 J.'],
    ['suhu-kalor-gas', 'Gas pada suhu tetap dimampatkan hingga volumenya setengah. Tekanannya menjadi ...', '2 kali semula', ['½ kali semula', 'tetap', '4 kali semula'], 'Hukum Boyle: P · V konstan. Volume setengah berarti tekanan dua kali.'],
    ['suhu-kalor-gas', 'Perpindahan kalor yang tidak memerlukan medium adalah ...', 'radiasi', ['konduksi', 'konveksi', 'difusi'], 'Kalor matahari sampai ke Bumi lewat ruang hampa sebagai radiasi gelombang elektromagnetik.'],
    ['suhu-kalor-gas', 'Gas dalam wadah tertutup (volume tetap) dipanaskan dari 300 K menjadi 600 K. Tekanannya menjadi ...', '2 kali semula', ['½ kali semula', 'tetap', '4 kali semula'], 'Hukum Gay-Lussac: P/T konstan pada volume tetap. Suhu mutlak dua kali berarti tekanan dua kali.'],

    /* ---- laju reaksi ---- */
    ['laju-reaksi', 'Konsentrasi pereaksi A dilipatkan dua dan laju reaksi menjadi empat kali. Orde reaksi terhadap A adalah ...', '2', ['0', '1', '4'], 'Orde m memenuhi 2^m = 4, sehingga m = 2.'],
    ['laju-reaksi', 'Katalis mempercepat reaksi dengan cara ...', 'menurunkan energi aktivasi', ['menaikkan energi pereaksi', 'menggeser kesetimbangan ke arah produk', 'menambah jumlah produk akhir'], 'Katalis membuka jalur reaksi dengan energi aktivasi lebih rendah. Katalis tidak habis dan tidak mengubah jumlah produk akhir.'],
    ['laju-reaksi', 'Serbuk seng bereaksi dengan asam lebih cepat daripada seng bongkahan dengan massa sama karena ...', 'luas permukaannya lebih besar', ['energi aktivasinya lebih kecil', 'suhunya lebih tinggi', 'massanya lebih kecil'], 'Serbuk memiliki lebih banyak permukaan yang bisa ditumbuk partikel asam, sehingga tumbukan efektif lebih sering.'],
    ['laju-reaksi', 'Laju suatu reaksi menjadi dua kali setiap suhu naik 10 °C. Jika suhu naik 30 °C, laju menjadi ...', '8 kali', ['6 kali', '4 kali', '9 kali'], 'Kenaikan 30 °C berarti tiga kali kenaikan 10 °C, sehingga laju menjadi 2 × 2 × 2 = 8 kali.'],

    /* ---- kesetimbangan ---- */
    ['kesetimbangan-kimia', 'Pada kesetimbangan dinamis, ...', 'laju reaksi maju sama dengan laju reaksi balik', ['reaksi berhenti', 'konsentrasi semua zat sama besar', 'seluruh pereaksi telah habis'], 'Reaksi tetap berlangsung ke dua arah dengan laju sama, sehingga konsentrasi tampak tidak berubah.'],
    ['kesetimbangan-kimia', 'Ekspresi Kc untuk reaksi N₂ + 3H₂ ⇌ 2NH₃ adalah ...', '[NH₃]² / ([N₂][H₂]³)', ['[NH₃] / ([N₂][H₂])', '[N₂][H₂]³ / [NH₃]²', '2[NH₃] / (3[H₂] + [N₂])'], 'Konsentrasi produk dipangkatkan koefisiennya di pembilang, pereaksi di penyebut.'],
    ['kesetimbangan-kimia', 'Pada N₂ + 3H₂ ⇌ 2NH₃, tekanan dinaikkan dengan memperkecil volume. Kesetimbangan bergeser ke ...', 'kanan (NH₃ bertambah)', ['kiri (N₂ dan H₂ bertambah)', 'tidak bergeser', 'arah yang tidak dapat ditentukan'], 'Sisi kanan hanya berisi 2 mol gas, sisi kiri 4 mol. Tekanan tinggi menggeser kesetimbangan ke sisi dengan mol gas lebih sedikit.'],
    ['kesetimbangan-kimia', 'Penambahan katalis pada sistem kesetimbangan akan ...', 'mempercepat tercapainya kesetimbangan tanpa menggeser posisinya', ['menggeser kesetimbangan ke produk', 'menggeser kesetimbangan ke pereaksi', 'mengubah nilai tetapan K'], 'Katalis mempercepat reaksi maju dan balik sama besar.'],
    ['kesetimbangan-kimia', 'Reaksi eksoterm dalam keadaan setimbang dipanaskan. Kesetimbangan bergeser ke arah ...', 'pereaksi', ['produk', 'tidak bergeser', 'semua arah sekaligus'], 'Kenaikan suhu menggeser kesetimbangan ke arah reaksi yang menyerap kalor (endoterm). Untuk reaksi eksoterm itu arah balik.'],

    /* ---- redoks dan elektrokimia ---- */
    ['redoks-elektrokimia', 'Bilangan oksidasi Mn dalam KMnO₄ adalah ...', '+7', ['+2', '+4', '+6'], 'K = +1, O = −2 × 4 = −8, jumlah harus 0, sehingga Mn = +7.'],
    ['redoks-elektrokimia', 'Pada reaksi Zn + Cu²⁺ → Zn²⁺ + Cu, zat yang bertindak sebagai oksidator adalah ...', 'Cu²⁺', ['Zn', 'Zn²⁺', 'Cu'], 'Cu²⁺ mengalami reduksi (+2 menjadi 0) dan mengoksidasi Zn, jadi Cu²⁺ adalah oksidator.'],
    ['redoks-elektrokimia', 'Pada sel Volta, anode adalah elektrode tempat terjadi ...', 'oksidasi dan bermuatan negatif', ['reduksi dan bermuatan positif', 'reduksi dan bermuatan negatif', 'oksidasi dan bermuatan positif'], 'Pada sel Volta, anode kutub negatif tempat oksidasi, katode kutub positif tempat reduksi.'],
    ['redoks-elektrokimia', 'Diketahui E° Zn²⁺/Zn = −0,76 V dan E° Cu²⁺/Cu = +0,34 V. Potensial sel Zn–Cu adalah ...', '+1,10 V', ['+0,42 V', '−1,10 V', '+0,76 V'], 'E° sel = E° katode − E° anode = 0,34 − (−0,76) = 1,10 V, dengan Cu sebagai katode.'],
    ['redoks-elektrokimia', 'Pada sel elektrolisis, reaksi reduksi terjadi di ...', 'katode', ['anode', 'jembatan garam', 'kedua elektrode sekaligus'], 'Pada elektrolisis katode berkutub negatif dan menarik kation yang akan tereduksi.'],
    ['redoks-elektrokimia', 'Korosi besi memerlukan ...', 'oksigen dan air', ['gas nitrogen kering', 'hanya cahaya matahari', 'air dalam ruang hampa'], 'Besi teroksidasi oleh oksigen dengan bantuan air, membentuk karat (besi oksida terhidrasi).'],

    /* ---- hidrokarbon ---- */
    ['hidrokarbon', 'Rumus umum alkana adalah ...', 'C<sub>n</sub>H<sub>2n+2</sub>', ['C<sub>n</sub>H<sub>2n</sub>', 'C<sub>n</sub>H<sub>2n−2</sub>', 'C<sub>n</sub>H<sub>n</sub>'], 'Alkana memiliki ikatan tunggal saja sehingga paling banyak mengikat hidrogen: 2n + 2 atom H.'],
    ['hidrokarbon', 'Berapa jumlah atom hidrogen dalam satu molekul pentana (5 atom karbon)?', '12', ['10', '11', '14'], 'Pentana adalah alkana dengan n = 5, sehingga jumlah H = 2n + 2 = 12 (C₅H₁₂).'],
    ['hidrokarbon', 'Etena dialirkan ke air brom yang berwarna jingga. Yang teramati adalah ...', 'warna jingga memudar', ['warna menjadi makin pekat', 'terbentuk endapan putih', 'tidak ada perubahan'], 'Ikatan rangkap pada alkena mengalami adisi dengan brom sehingga warna brom hilang. Alkana tidak bereaksi dengan cara ini.'],
    ['hidrokarbon', 'Pembakaran sempurna hidrokarbon menghasilkan ...', 'CO₂ dan H₂O', ['CO dan H₂', 'C dan H₂O', 'CO dan jelaga'], 'Dengan oksigen berlebih, semua karbon menjadi CO₂ dan semua hidrogen menjadi H₂O.'],
    ['hidrokarbon', 'Senyawa CH₃–CH=CH₂ bernama ...', 'propena', ['propana', 'propuna', 'butena'], 'Tiga karbon (prop-) dan satu ikatan rangkap dua (-ena) menghasilkan propena.'],
    ['hidrokarbon', 'Fraksi-fraksi minyak bumi dipisahkan dengan cara ...', 'distilasi bertingkat', ['penyaringan', 'kromatografi kertas', 'sublimasi'], 'Setiap fraksi memiliki rentang titik didih berbeda, sehingga dapat dipisahkan dalam menara distilasi.'],

    /* ---- momentum dan impuls ---- */
    ['momentum-impuls', 'Momentum benda 3 kg yang bergerak 4 m/s adalah ...', '12 kg·m/s', ['7 kg·m/s', '1,33 kg·m/s', '48 kg·m/s'], 'p = m · v = 3 × 4 = 12 kg·m/s.'],
    ['momentum-impuls', 'Gaya 50 N bekerja selama 0,2 s pada sebuah bola. Impuls yang diberikan adalah ...', '10 N·s', ['250 N·s', '0,004 N·s', '50,2 N·s'], 'I = F · Δt = 50 × 0,2 = 10 N·s, yang sama dengan perubahan momentum bola.'],
    ['momentum-impuls', 'Bola 2 kg bergerak 3 m/s menumbuk bola 1 kg yang diam, lalu keduanya menyatu. Kecepatan setelah tumbukan adalah ...', '2 m/s', ['1 m/s', '3 m/s', '4,5 m/s'], 'Momentum kekal: 2 × 3 = (2 + 1) × v′, sehingga v′ = 2 m/s.'],
    ['momentum-impuls', 'Koefisien restitusi pada tumbukan lenting sempurna bernilai ...', '1', ['0', '0,5', '2'], 'Pada tumbukan lenting sempurna kecepatan relatif sebelum dan sesudah tumbukan sama besar, jadi e = 1.'],
    ['momentum-impuls', 'Momentum total suatu sistem tetap jika ...', 'resultan gaya luar pada sistem sama dengan nol', ['energi kinetik sistem selalu tetap', 'semua benda bergerak lurus', 'massa benda sama besar'], 'Itulah syarat hukum kekekalan momentum. Energi kinetik tidak selalu kekal.'],

    /* ---- fluida ---- */
    ['fluida', 'Tekanan hidrostatis pada kedalaman 5 m dalam air (ρ = 1.000 kg/m³, g = 10 m/s²) adalah ...', '50.000 Pa', ['5.000 Pa', '500 Pa', '500.000 Pa'], 'P = ρ · g · h = 1.000 × 10 × 5 = 50.000 Pa.'],
    ['fluida', 'Pada pompa hidrolik, piston kecil luas 10 cm² diberi gaya 50 N. Gaya pada piston besar luas 200 cm² adalah ...', '1.000 N', ['2,5 N', '250 N', '10.000 N'], 'F₂ = F₁ × A₂ / A₁ = 50 × 200 / 10 = 1.000 N.'],
    ['fluida', 'Benda bervolume 0,002 m³ tercelup seluruhnya dalam air (ρ = 1.000 kg/m³, g = 10 m/s²). Gaya apungnya adalah ...', '20 N', ['2 N', '200 N', '0,02 N'], 'F = ρ · g · V = 1.000 × 10 × 0,002 = 20 N.'],
    ['fluida', 'Sebuah benda akan mengapung dalam fluida bila ...', 'massa jenis benda lebih kecil daripada massa jenis fluida', ['massa jenis benda lebih besar daripada massa jenis fluida', 'massa benda lebih besar daripada massa fluida', 'volume benda lebih besar daripada volume fluida'], 'Bila ρ benda < ρ fluida, gaya apung penuh melebihi berat benda sehingga sebagian benda muncul di permukaan.'],
    ['fluida', 'Sayap pesawat mendapat gaya angkat karena udara di atas sayap ...', 'mengalir lebih cepat sehingga tekanannya lebih kecil', ['mengalir lebih lambat sehingga tekanannya lebih kecil', 'mengalir lebih cepat sehingga tekanannya lebih besar', 'bersuhu lebih tinggi sehingga massa jenisnya besar'], 'Menurut Bernoulli, kecepatan besar berarti tekanan kecil, sehingga tekanan di bawah sayap mendorong ke atas.'],

    /* ---- optik ---- */
    ['optik-geometri', 'Sinar datang membentuk sudut 30° terhadap garis normal cermin datar. Sudut pantulnya adalah ...', '30°', ['60°', '15°', '90°'], 'Hukum pemantulan: sudut datang sama dengan sudut pantul.'],
    ['optik-geometri', 'Benda diletakkan 20 cm di depan cermin cekung berfokus 10 cm. Jarak bayangannya adalah ...', '20 cm', ['10 cm', '30 cm', '6,7 cm'], '1/s′ = 1/f − 1/s = 1/10 − 1/20 = 1/20, sehingga s′ = 20 cm. Bayangan nyata, terbalik, dan sama besar.'],
    ['optik-geometri', 'Sebuah lensa memiliki jarak fokus 50 cm. Kekuatan lensanya adalah ...', '2 dioptri', ['0,5 dioptri', '5 dioptri', '50 dioptri'], 'P = 1/f dengan f dalam meter: 1 / 0,5 = 2 dioptri.'],
    ['optik-geometri', 'Cahaya dari udara masuk ke air dengan sudut datang tertentu. Cahaya dibiaskan ...', 'mendekati garis normal', ['menjauhi garis normal', 'sejajar garis normal', 'tidak dibelokkan'], 'Air lebih rapat optik dari udara, sehingga sinar membelok mendekati garis normal.'],
    ['optik-geometri', 'Serat optik dapat menyalurkan cahaya karena memanfaatkan ...', 'pemantulan sempurna', ['difraksi', 'polarisasi', 'dispersi'], 'Cahaya terus dipantulkan sempurna di dinding dalam serat karena sudut datangnya melebihi sudut kritis.'],
    ['optik-geometri', 'Penderita miopia (rabun jauh) dibantu dengan kacamata berlensa ...', 'cekung', ['cembung', 'datar', 'silinder'], 'Lensa cekung menyebarkan sinar sehingga bayangan jatuh tepat di retina, bukan di depannya.'],

    /* ---- listrik statis ---- */
    ['listrik-statis', 'Dua muatan sejenis akan ...', 'tolak-menolak', ['tarik-menarik', 'saling menetralkan tanpa gaya', 'tidak berinteraksi'], 'Muatan sejenis tolak-menolak, muatan berlainan jenis tarik-menarik.'],
    ['listrik-statis', 'Jarak antara dua muatan dijadikan dua kali semula. Gaya Coulomb menjadi ...', '¼ kali semula', ['½ kali semula', '2 kali semula', '4 kali semula'], 'F sebanding dengan 1/r². Jarak 2 kali berarti gaya 1/4 kali.'],
    ['listrik-statis', 'Dua muatan masing-masing 1 μC (10⁻⁶ C) berjarak 3 cm (k = 9 × 10⁹ N·m²/C²). Besar gaya Coulomb adalah ...', '10 N', ['3 N', '30 N', '100 N'], 'F = 9 × 10⁹ × 10⁻⁶ × 10⁻⁶ / (0,03)² = 9 × 10⁻³ / 9 × 10⁻⁴ = 10 N.'],
    ['listrik-statis', 'Penggaris plastik yang digosok kain wol menjadi bermuatan negatif karena ...', 'menerima elektron', ['kehilangan elektron', 'menerima proton', 'kehilangan proton'], 'Yang berpindah adalah elektron. Benda yang kelebihan elektron bermuatan negatif.'],
    ['listrik-statis', 'Kapasitor 2 μF dihubungkan ke tegangan 10 V. Muatan yang tersimpan adalah ...', '20 μC', ['0,2 μC', '5 μC', '12 μC'], 'Q = C · V = 2 μF × 10 V = 20 μC.']
  ].map((r) => ({ t: r[0], q: r[1], a: r[2], w: r[3], e: r[4] }));

  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  };
  const mem = {
    all() { try { return JSON.parse(localStorage.getItem('kf-kuis') || '{}'); } catch (e) { return {}; } },
    get(k) { return this.all()[k]; },
    set(k, v) { try { const o = this.all(); o[k] = v; localStorage.setItem('kf-kuis', JSON.stringify(o)); } catch (e) { /* penyimpanan tidak tersedia */ } }
  };
  KF.hasQuiz = (id) => Q.some((x) => x.t === id);
  const artOf = (id) => (KF.articles || []).find((a) => a.id === id);

  KF.register('kuis', {
    title: 'Kuis',
    render(root, param) {
      let off = () => {};
      const topics = (KF.articles || []).filter((a) => Q.some((x) => x.t === a.id));
      const subOf = (sub) => topics.filter((a) => a.sub === sub).map((a) => a.id);

      function setup(pre) {
        off();
        let scope = pre ? 'satu' : 'semua', topic = pre || topics[0].id, count = 10;
        root.innerHTML = `
          <div class="wrap">
            <header class="sim-head">
              <h1>Kuis</h1>
              <p>Uji pemahamanmu setelah membaca materi atau mencoba simulator. Setiap soal langsung dibahas, dan jawaban yang salah diberi tautan ke materi yang perlu diulang.</p>
            </header>
            <div class="quiz">
              <div class="qset"><b id="l1">Topik</b>
                <div class="seg" role="group" aria-labelledby="l1">
                  <button type="button" data-s="semua">Semua</button><button type="button" data-s="kimia">Kimia</button><button type="button" data-s="fisika">Fisika</button><button type="button" data-s="satu">Satu materi</button>
                </div>
                <div class="field sel" id="pick" style="margin-top:10px"><label for="tp">Materi</label>
                  <select id="tp">${topics.map((a) => `<option value="${a.id}">${a.title}</option>`).join('')}</select></div>
              </div>
              <div class="qset"><b id="l2">Jumlah soal</b>
                <div class="seg" role="group" aria-labelledby="l2" id="cnt">
                  <button type="button" data-n="5">5</button><button type="button" data-n="10">10</button><button type="button" data-n="15">15</button>
                </div>
              </div>
              <p class="note" id="info"></p>
              <button class="btn" type="button" id="go">Mulai kuis</button>
              <p id="best" style="margin:14px 0 0;color:var(--ink-2);font-size:.9rem"></p>
            </div>
          </div>`;
        const segS = root.querySelectorAll('[data-s]'), segN = root.querySelectorAll('[data-n]');
        const pool = () => Q.filter((x) => scope === 'semua' || (scope === 'satu' ? x.t === topic : subOf(scope).indexOf(x.t) >= 0));
        const draw = () => {
          segS.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === scope)));
          segN.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === count)));
          root.querySelector('#pick').style.display = scope === 'satu' ? '' : 'none';
          root.querySelector('#tp').value = topic;
          const n = pool().length;
          root.querySelector('#info').textContent = `Tersedia ${n} soal untuk pilihan ini.` + (count > n ? ` Kuis akan memakai ${n} soal.` : '');
          const key = scope === 'satu' ? topic : scope, b = mem.get(key);
          root.querySelector('#best').textContent = b ? `Skor terbaikmu di pilihan ini: ${b.s} dari ${b.n}.` : '';
        };
        segS.forEach((b) => b.addEventListener('click', () => { scope = b.dataset.s; draw(); }));
        segN.forEach((b) => b.addEventListener('click', () => { count = +b.dataset.n; draw(); }));
        root.querySelector('#tp').addEventListener('change', (e) => { topic = e.target.value; draw(); });
        root.querySelector('#go').addEventListener('click', () => run(shuffle(pool()).slice(0, count), scope === 'satu' ? topic : scope));
        draw();
      }

      function run(list, key) {
        off();
        const items = list.map((x) => {
          const opts = shuffle([x.a].concat(x.w));
          return { x, opts, ans: opts.indexOf(x.a), pick: -1 };
        });
        let i = 0;
        root.innerHTML = `
          <div class="wrap">
            <div class="quiz">
              <div class="qbar" id="bar" role="img"></div>
              <p class="qmeta" id="meta"></p>
              <h2 class="qq" id="qq" tabindex="-1"></h2>
              <div class="qopts" id="opts" role="group" aria-label="Pilihan jawaban"></div>
              <div id="fb" aria-live="polite"></div>
              <div class="qnav"><button class="btn" type="button" id="nx" hidden></button><button class="btn line" type="button" id="quit">Keluar</button></div>
            </div>
          </div>`;
        const $ = (s) => root.querySelector(s);
        function paint() {
          const it = items[i];
          $('#bar').innerHTML = items.map((m, k) => `<i class="${m.pick < 0 ? (k === i ? 'cur' : '') : (m.pick === m.ans ? 'ok' : 'no')}"></i>`).join('');
          $('#bar').setAttribute('aria-label', `Soal ${i + 1} dari ${items.length}`);
          const a = artOf(it.x.t);
          $('#meta').textContent = `Soal ${i + 1} dari ${items.length}` + (a ? `, ${a.title}` : '');
          $('#qq').textContent = it.x.q;
          $('#opts').innerHTML = it.opts.map((o, k) => `<button type="button" class="opt" data-k="${k}"><span class="key">${k + 1}</span><span>${o}</span></button>`).join('');
          $('#fb').innerHTML = '';
          $('#nx').hidden = true;
          $('#opts').querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => choose(+b.dataset.k)));
        }
        function choose(k) {
          const it = items[i];
          if (it.pick >= 0) return;
          it.pick = k;
          const ok = k === it.ans;
          $('#opts').querySelectorAll('.opt').forEach((b, n) => {
            b.disabled = true;
            if (n === it.ans) b.classList.add('ok');
            else if (n === k) b.classList.add('no');
          });
          const a = artOf(it.x.t);
          $('#fb').innerHTML = `<div class="qfb ${ok ? 'ok' : 'no'}"><b>${ok ? 'Benar.' : 'Belum tepat.'}</b> ${it.x.e}${!ok && a ? ` <a href="#/materi/${a.id}">Baca materi ${a.title}</a>` : ''}</div>`;
          $('#bar').innerHTML = items.map((m, n) => `<i class="${m.pick < 0 ? (n === i ? 'cur' : '') : (m.pick === m.ans ? 'ok' : 'no')}"></i>`).join('');
          const nx = $('#nx');
          nx.hidden = false;
          nx.textContent = i === items.length - 1 ? 'Lihat hasil' : 'Soal berikutnya';
          nx.focus();
        }
        $('#nx').addEventListener('click', () => { if (i === items.length - 1) finish(); else { i++; paint(); $('#qq').focus(); } });
        $('#quit').addEventListener('click', () => setup());
        const onKey = (e) => {
          if (e.metaKey || e.ctrlKey || e.altKey) return;
          if (/^[1-4]$/.test(e.key) && items[i].pick < 0 && +e.key <= items[i].opts.length) choose(+e.key - 1);
        };
        document.addEventListener('keydown', onKey);
        off = () => document.removeEventListener('keydown', onKey);
        paint();

        function finish() {
          off();
          const n = items.length, s = items.filter((m) => m.pick === m.ans).length;
          const prev = mem.get(key);
          if (!prev || s / n >= prev.s / prev.n) mem.set(key, { s, n });
          const wrong = items.filter((m) => m.pick !== m.ans);
          const byTopic = {};
          wrong.forEach((m) => { byTopic[m.x.t] = (byTopic[m.x.t] || 0) + 1; });
          const msg = s === n ? 'Sempurna.' : s / n >= 0.7 ? 'Pemahamanmu sudah kuat.' : s / n >= 0.4 ? 'Sudah separuh jalan. Ulangi bagian yang salah.' : 'Mulai dari materi, lalu coba lagi.';
          root.innerHTML = `
            <div class="wrap">
              <div class="quiz">
                <p class="qmeta">Hasil kuis</p>
                <h1 class="qscore">${s} dari ${n} benar</h1>
                <p style="margin:6px 0 14px;font-size:1.1rem">${msg}</p>
                <div class="qbar">${items.map((m) => `<i class="${m.pick === m.ans ? 'ok' : 'no'}"></i>`).join('')}</div>
                ${wrong.length ? `<h2 style="font-size:1.25rem;margin:28px 0 8px">Perlu diulang</h2>
                <ul class="src">${Object.keys(byTopic).map((t) => { const a = artOf(t); return `<li><a href="#/materi/${t}">${a ? a.title : t}</a>, ${byTopic[t]} soal salah</li>`; }).join('')}</ul>
                <details class="qrev"><summary>Lihat soal yang salah</summary>${wrong.map((m) => `<div class="qfb no"><b>${m.x.q}</b><br>Jawaban benar: ${m.x.a}. ${m.x.e}</div>`).join('')}</details>` : ''}
                <div class="qnav" style="margin-top:26px"><button class="btn" type="button" id="again">Ulangi dengan soal baru</button><button class="btn line" type="button" id="chg">Ganti topik</button></div>
              </div>
            </div>`;
          root.querySelector('#again').addEventListener('click', () => {
            const pool = Q.filter((x) => key === 'semua' || (key === 'kimia' || key === 'fisika' ? subOf(key).indexOf(x.t) >= 0 : x.t === key));
            run(shuffle(pool).slice(0, n), key);
          });
          root.querySelector('#chg').addEventListener('click', () => setup());
          window.scrollTo(0, 0);
        }
      }

      if (param && topics.some((a) => a.id === param)) run(shuffle(Q.filter((x) => x.t === param)), param);
      else setup();
      return () => off();
    }
  });
})();
