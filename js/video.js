/* Halaman Video belajar: channel YouTube yang membahas kimia dan fisika, dan pencarian per materi */
(function () {
  'use strict';
  const KF = window.KF;
  const YT = 'https://www.youtube.com/';

  /* [nama, tautan, deskripsi, bahasa] */
  const GROUPS = [
    ['Kimia SMA, bahasa Indonesia', '#d92d3f', [
      ['Kimia Edukasi', YT + '@KimiaEdukasi', 'Pelajaran kimia SMA kelas 10 sampai 12.', 'Indonesia'],
      ['Swasti Kimia', YT + '@swastikimia', 'Materi kimia kelas X sampai XII, pembahasan soal, dan tips belajar.', 'Indonesia'],
      ['Dewa Kimia', YT + 'channel/UCOFfrKym-xd2vKDJGpmo_HA', 'Kimia kelas 10 sampai 12 dengan contoh soal dari ujian nasional dan seleksi masuk perguruan tinggi.', 'Indonesia'],
      ['Kimia with Mr. Bayu', YT + 'c/KimiawithMrBayu', 'Penjelasan konsep, pembahasan soal, dan tips menghadapi ujian kimia SMA.', 'Indonesia']
    ]],
    ['Fisika SMA, bahasa Indonesia', '#3558c4', [
      ['Pak Wisnu Fisika Online', YT + 'channel/UCA5z13GFHemUIFmHmslG-sg', 'Fisika SMP dan SMA sampai persiapan masuk perguruan tinggi, dengan cara cepat mengerjakan soal.', 'Indonesia']
    ]],
    ['Semua pelajaran dan sains umum, bahasa Indonesia', '#12968f', [
      ['Ruangguru', YT + '@Ruangguru', 'Pelajaran sekolah dan persiapan ujian. Cari playlist kimia dan fisika sesuai kelasmu.', 'Indonesia'],
      ['Zenius', YT + '@ZeniusEducation', 'Pelajaran SMA dan persiapan UTBK. Cari video kimia dan fisika di daftar playlist.', 'Indonesia'],
      ['Khan Academy Indonesia', YT + '@KhanAcademyIndonesia', 'Kanal Khan Academy berbahasa Indonesia.', 'Indonesia'],
      ['Kok Bisa?', YT + '@kokbisa', 'Animasi yang menjawab pertanyaan sains sehari-hari dengan bahasa sederhana.', 'Indonesia']
    ]],
    ['Kimia dan fisika, bahasa Inggris', '#6a43b8', [
      ['Khan Academy', YT + '@khanacademy', 'Kursus lengkap kimia dan fisika dari dasar hingga lanjut.', 'Inggris'],
      ['CrashCourse', YT + '@crashcourse', 'Seri video singkat yang cepat dan visual, termasuk seri kimia.', 'Inggris'],
      ['The Organic Chemistry Tutor', YT + '@TheOrganicChemistryTutor', 'Kimia umum, kimia organik, fisika, dan matematika, banyak contoh soal langkah demi langkah.', 'Inggris'],
      ['Professor Dave Explains', YT + '@ProfessorDaveExplains', 'Kimia, fisika, biologi, dan matematika untuk SMA dan perkuliahan tahun awal.', 'Inggris'],
      ['Periodic Videos', YT + '@PeriodicVideos', 'Satu video untuk setiap unsur tabel periodik, dari University of Nottingham.', 'Inggris'],
      ['minutephysics', YT + '@MinutePhysics', 'Penjelasan fisika dalam video pendek.', 'Inggris'],
      ['Veritasium', YT + '@veritasium', 'Sains populer yang membahas salah kaprah dan fenomena menarik.', 'Inggris'],
      ['PhET Simulations', YT + '@PhETSimulations', 'Kanal resmi simulasi interaktif PhET dari University of Colorado Boulder.', 'Inggris']
    ]]
  ];

  KF.register('video', {
    title: 'Video belajar',
    nav: 'materi',
    render(root) {
      const arts = KF.articles || [];
      root.innerHTML = `
        <div class="wrap">
          <header class="sim-head">
            <h1>Video belajar</h1>
            <p>Channel YouTube yang membahas kimia dan fisika, dipilih agar cocok dengan materi SMA. Semua tautan terbuka di tab baru.</p>
          </header>
          ${GROUPS.map(([g, col, items]) => `
            <div class="sec-title"><h2>${g}</h2></div>
            <ul class="index">${items.map(([n, u, d, l]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer" style="--c:${col}"><b>${n}</b><span>${d}</span><span class="vary">Bahasa ${l}</span></a></li>`).join('')}</ul>`).join('')}
          <div class="sec-title"><h2>Cari video per materi</h2></div>
          <p class="note" style="margin-top:0">Tautan di bawah membuka hasil pencarian YouTube untuk topik tersebut. Bandingkan beberapa penjelasan, lalu uji dirimu dengan kuis.</p>
          <ol class="toc">${arts.map((a, i) => `<li><a href="${YT}results?search_query=${encodeURIComponent(a.title + ' SMA')}" target="_blank" rel="noopener noreferrer" style="--c:${a.sub === 'fisika' ? '#3558c4' : a.sub === 'kimia' ? '#d92d3f' : '#12968f'}"><span class="n">${i + 1}</span><b>${a.title}</b><small>Cari di YouTube</small></a></li>`).join('')}</ol>
          <p style="margin:28px 0 0;font-size:.9rem;color:var(--ink-2)">Isi channel berubah dari waktu ke waktu. Kualitas penjelasan juga berbeda-beda, jadi cocokkan dengan buku pelajaran atau materi di situs ini.</p>
        </div>`;
    }
  });
})();
