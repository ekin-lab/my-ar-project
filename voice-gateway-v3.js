/**
 * voice-gateway-v3.js — Extended Interactive Film Personal Assistant Gateway for LENTERAS AR
 * Drop-in script: load in your existing index.html with:
 *   <script src="./voice-gateway-v3.js"></script>
 *
 * Fitur Utama v3:
 * 1. 40+ Q&A perfilman lengkap (Indonesia & Inggris): LENTERAS, pra-produksi,
 *    penulisan naskah, penyutradaraan, kru, kamera, lensa, pencahayaan, audio,
 *    editing, color grading, efek suara, distribusi, festival, & etika produksi.
 * 2. Smart Fuzzy/Keyword Scoring Matcher (tahan typo ringan & kalimat panjang).
 * 3. Saran pertanyaan lanjutan dinamis (follow-up chips) di setiap jawaban.
 * 4. Voice-to-Text (Web Speech API) + Text-to-Speech (TTS) opsional.
 * 5. Anti-error: pengecekan elemen DOM aman, fallback lokal jika API tidak ada,
 *    serta cloneNode untuk mencegah listener ganda dari script lama.
 */
(function (window, document) {
  'use strict';

  const FILM_KNOWLEDGE_BASE = [
    // =========================================================================
    // 1. LENTERAS, LOGO & APLIKASI AR
    // =========================================================================
    {
      id: 'lenteras',
      keys: ['apa itu lenteras', 'what is lenteras', 'tentang lenteras', 'lenteras', 'iain sas babel', 'komunitas film'],
      answer_id:
        'LENTERAS (Lensa Terang IAIN SAS Babel) adalah komunitas kreatif fotografi, sinematografi, dan media visual di IAIN Syaikh Abdurrahman Siddik Bangka Belitung yang berfokus pada produksi karya visual edukatif dan sinematik.',
      answer_en:
        'LENTERAS (Lensa Terang IAIN SAS Babel) is a creative photography, cinematography, and visual media community at IAIN Syaikh Abdurrahman Siddik Bangka Belitung focused on educational and cinematic storytelling.',
      followups_id: ['Arti logo LENTERAS', 'Tahapan produksi film', 'Cara pakai aplikasi AR'],
      followups_en: ['LENTERAS logo meaning', 'Film production stages', 'How to use this AR app']
    },
    {
      id: 'arti_logo',
      keys: ['arti logo', 'makna logo', 'logo meaning', 'pita film', 'bilah merah', 'red blade', 'lingkaran emas'],
      answer_id:
        'Logo LENTERAS menampilkan gulungan pita film berbentuk huruf "L" (Lenteras), bukaan lensa kamera (shutter) dengan satu bilah merah sebagai simbol semangat dan fokus, serta lingkaran emas yang melambangkan pencerahan dan karya yang bersinar.',
      answer_en:
        'The LENTERAS logo features an L-shaped film strip ribbon, a camera shutter aperture with a signature red blade representing passion and focus, and a gold medallion symbolizing illumination and bright creative works.',
      followups_id: ['Apa itu LENTERAS?', 'Jenis ukuran shot', 'Tips pencahayaan'],
      followups_en: ['What is LENTERAS?', 'Types of shot sizes', 'Lighting tips']
    },
    {
      id: 'lokasi_iain',
      keys: ['dimana iain', 'lokasi iain', 'where is iain', 'bangka belitung', 'alamat', 'location'],
      answer_id:
        'IAIN Syaikh Abdurrahman Siddik Bangka Belitung (IAIN SAS Babel) berlokasi di Kabupaten Bangka, Provinsi Kepulauan Bangka Belitung, Indonesia.',
      answer_en:
        'IAIN Syaikh Abdurrahman Siddik Bangka Belitung (IAIN SAS Babel) is located in Bangka Regency, Bangka Belitung Islands Province, Indonesia.',
      followups_id: ['Apa itu LENTERAS?', 'Festival film Indonesia', 'Tahapan produksi film'],
      followups_en: ['What is LENTERAS?', 'Indonesian film festivals', 'Film production stages']
    },
    {
      id: 'cara_pakai',
      keys: ['cara pakai', 'how to use', 'cara menggunakan', 'panduan', 'tutorial ar', 'scan logo'],
      answer_id:
        'Arahkan kamera ke logo LENTERAS (atau tekan tombol Scan Lock), lalu tekan tombol Mikrofon untuk bertanya dengan suara atau ketik pertanyaanmu di kolom bawah. Tekan tombol 🔇 Suara di kanan atas panel jika ingin asisten membacakan jawabannya.',
      answer_en:
        'Point your camera at the LENTERAS logo (or tap Scan Lock), then tap the Microphone button to ask by voice or type in the box below. Toggle the 🔇 Suara button in the panel header if you want the assistant to read answers aloud.',
      followups_id: ['Tahapan produksi film', 'Tips kamera pemula', 'Tips rekam audio jernih'],
      followups_en: ['Film production stages', 'Beginner camera tips', 'Clean audio tips']
    },

    // =========================================================================
    // 2. PRA-PRODUKSI & PENULISAN NASKAH
    // =========================================================================
    {
      id: 'tahapan_produksi',
      keys: ['tahapan produksi', 'proses bikin film', 'cara bikin film', 'alur produksi', 'production stages', 'how to make a film'],
      answer_id:
        'Pembuatan film terdiri dari 5 tahap utama: (1) Pengembangan Ide & Naskah, (2) Pra-Produksi (casting, lokasi, storyboard, jadwal, budget), (3) Produksi (proses syuting), (4) Pasca-Produksi (editing, color grading, sound design), dan (5) Distribusi/Pemutaran.',
      answer_en:
        'Filmmaking has 5 main stages: (1) Development & Scriptwriting, (2) Pre-Production (casting, location scouting, storyboard, schedule, budget), (3) Production (shooting), (4) Post-Production (editing, color grading, sound design), and (5) Distribution/Exhibition.',
      followups_id: ['Apa itu logline?', 'Fungsi storyboard', 'Apa tugas sutradara?'],
      followups_en: ['What is a logline?', 'Purpose of a storyboard', 'Role of a director']
    },
    {
      id: 'logline',
      keys: ['logline', 'premis', 'premise', 'ide cerita', 'kalimat inti'],
      answer_id:
        'Logline adalah ringkasan cerita dalam 1–2 kalimat yang memuat 3 unsur: Tokoh Utama + Tujuan/Misi + Konflik/Rintangan utama. Contoh: "Seorang mahasiswa pemalu harus menyelesaikan film tugas akhir dalam 24 jam sebelum dosennya menolak kelulusannya."',
      answer_en:
        'A logline summarizes your story in 1–2 sentences using 3 elements: Protagonist + Goal + Central Conflict/Obstacle. Keep it punchy and clear before writing the full script.',
      followups_id: ['Struktur 3 babak', 'Format penulisan naskah', 'Cara bikin karakter kuat'],
      followups_en: ['Three-act structure', 'Script format', 'Creating strong characters']
    },
    {
      id: 'sinopsis_treatment',
      keys: ['sinopsis', 'synopsis', 'treatment', 'outline', 'kerangka cerita'],
      answer_id:
        'Sinopsis adalah ringkasan cerita dari awal sampai akhir (termasuk ending) dalam 1–3 paragraf. Treatment adalah pengembangan sinopsis menjadi uraian adegan demi adegan tanpa dialog lengkap, berguna sebelum masuk ke naskah final.',
      answer_en:
        'A synopsis summarizes the full story including the ending in 1–3 paragraphs. A treatment expands the synopsis into a scene-by-scene narrative outline without full dialogue, bridging the gap to the screenplay.',
      followups_id: ['Apa itu logline?', 'Struktur 3 babak', 'Fungsi storyboard'],
      followups_en: ['What is a logline?', 'Three-act structure', 'Purpose of a storyboard']
    },
    {
      id: 'tiga_babak',
      keys: ['3 babak', 'tiga babak', 'three act', 'struktur cerita', 'plot', 'klimaks', 'konflik'],
      answer_id:
        'Struktur 3 Babak klasik: (1) Setup (25%): perkenalan dunia, tokoh, dan pemicu konflik (inciting incident). (2) Confrontation (50%): konflik memuncak dan rintangan makin berat. (3) Resolution (25%): klimaks dan penyelesaian akhir.',
      answer_en:
        'The Three-Act Structure: (1) Setup (25%): world, character, and inciting incident. (2) Confrontation (50%): rising stakes and obstacles. (3) Resolution (25%): climax and aftermath.',
      followups_id: ['Cara bikin karakter kuat', 'Format penulisan naskah', 'Apa itu plot twist?'],
      followups_en: ['Creating strong characters', 'Script format', 'What is a plot twist?']
    },
    {
      id: 'format_naskah',
      keys: ['format naskah', 'skenario', 'script', 'screenplay', 'int.', 'ext.', 'slugline', 'font naskah'],
      answer_id:
        'Format standar naskah film memakai font Courier New ukuran 12 (1 halaman ≈ 1 menit durasi layar). Setiap adegan dimulai dengan Slugline seperti "INT. KAMPUS - SIANG" (INT = dalam ruangan, EXT = luar ruangan).',
      answer_en:
        'Standard screenplays use Courier New 12pt (1 page ≈ 1 minute of screen time). Every scene starts with a Slugline like "INT. CAMPUS - DAY" (INT = interior, EXT = exterior).',
      followups_id: ['Apa itu dialog yang bagus?', 'Software tulis naskah', 'Fungsi storyboard'],
      followups_en: ['Good dialogue tips', 'Screenwriting software', 'Purpose of a storyboard']
    },
    {
      id: 'software_naskah',
      keys: ['software naskah', 'aplikasi naskah', 'celtx', 'final draft', 'fountain', 'writerduet', 'tulis skenario'],
      answer_id:
        'Aplikasi penulisan naskah populer: WriterDuet (gratis & kolaboratif online), Fade In, Celtx, atau Studiobinder. Semuanya otomatis mengatur margin dialog, karakter, dan slugline sesuai standar industri.',
      answer_en:
        'Popular screenwriting apps: WriterDuet (free tier & cloud collaboration), Fade In, Celtx, or StudioBinder. They auto-format sluglines, action lines, and dialogue to industry standards.',
      followups_id: ['Format penulisan naskah', 'Fungsi storyboard', 'Apa itu shot list?'],
      followups_en: ['Script format', 'Purpose of a storyboard', 'What is a shot list?']
    },
    {
      id: 'karakter_kuat',
      keys: ['karakter', 'tokoh', 'protagonis', 'antagonis', 'character arc', 'character'],
      answer_id:
        'Karakter yang kuat punya 3 hal: Keinginan (Want) yang jelas, Kelemahan (Flaw) yang membuatnya manusiawi, dan Perubahan (Character Arc) di akhir cerita. Antagonis terbaik adalah yang punya alasan masuk akal di sudut pandangnya sendiri.',
      answer_en:
        'Strong characters have 3 traits: a clear Want, a relatable Flaw, and a Character Arc showing growth by the end. The best antagonists believe they are the hero of their own story.',
      followups_id: ['Apa itu dialog yang bagus?', 'Apa itu plot twist?', 'Struktur 3 babak'],
      followups_en: ['Good dialogue tips', 'What is a plot twist?', 'Three-act structure']
    },
    {
      id: 'dialog_bagus',
      keys: ['dialog', 'dialogue', 'subtext', 'show dont tell', 'percakapan'],
      answer_id:
        'Terapkan prinsip "Show, Don’t Tell": jika bisa ditunjukkan lewat ekspresi atau tindakan, tidak perlu diucapkan. Dialog yang hidup biasanya pendek, penuh subteks (makna tersirat), dan mencerminkan latar belakang masing-masing tokoh.',
      answer_en:
        'Follow "Show, Don’t Tell": if an action or expression says it, cut the line. Great dialogue is concise, uses subtext (meaning beneath the words), and sounds distinct for each character.',
      followups_id: ['Cara bikin karakter kuat', 'Tips directing aktor', 'Format penulisan naskah'],
      followups_en: ['Creating strong characters', 'Directing actors tips', 'Script format']
    },
    {
      id: 'plot_twist',
      keys: ['plot twist', 'ending mengejutkan', 'kejutan cerita', 'twist'],
      answer_id:
        'Plot twist yang bagus harus terasa mengejutkan sekaligus masuk akal jika ditonton ulang. Tanamkan petunjuk halus (foreshadowing) sejak awal cerita agar penonton tidak merasa ditipu.',
      answer_en:
        'A great plot twist feels surprising in the moment yet inevitable on a rewatch. Plant subtle clues (foreshadowing) earlier so the reveal feels earned.',
      followups_id: ['Struktur 3 babak', 'Genre film pendek terbaik', 'Apa itu logline?'],
      followups_en: ['Three-act structure', 'Best short film genres', 'What is a logline?']
    },
    {
      id: 'genre_film',
      keys: ['genre', 'horor', 'komedi', 'drama', 'dokumenter', 'sci-fi', 'thriller', 'film pendek terbaik'],
      answer_id:
        'Genre paling ramah untuk film pendek kampus/indie: Drama (fokus emosi & 1–2 konflik intim), Dokumenter (kisah nyata sekitar kita), Komedi Situasi (1 lokasi), atau Thriller/Horor psikologis (bermain dengan suara & bayangan).',
      answer_en:
        'Best genres for short/indie films: Drama (intimate emotional stakes), Documentary (real local stories), Situational Comedy (single location), or Psychological Thriller/Horror (relying on sound and shadow).',
      followups_id: ['Cara bikin film dokumenter', 'Tips film budget minim', 'Apa itu logline?'],
      followups_en: ['How to make a documentary', 'Low-budget film tips', 'What is a logline?']
    },
    {
      id: 'dokumenter',
      keys: ['dokumenter', 'documentary', 'wawancara', 'interview', 'b-roll', 'narator'],
      answer_id:
        'Tips film dokumenter kuat: lakukan riset mendalam pada subjek, rekam wawancara di lokasi yang tenang dan bermakna, serta kumpulkan banyak B-Roll (gambar aktivitas pendukung) agar penonton tidak bosan melihat orang berbicara saja.',
      answer_en:
        'Strong documentary tips: research your subject deeply, record interviews in quiet meaningful locations, and capture plenty of B-Roll showing action so viewers stay visually engaged.',
      followups_id: ['Tips rekam audio jernih', 'Jenis ukuran shot', 'Tahapan produksi film'],
      followups_en: ['Clean audio tips', 'Types of shot sizes', 'Film production stages']
    },
    {
      id: 'storyboard_shotlist',
      keys: ['storyboard', 'shot list', 'shotlist', 'sketsa adegan', 'breakdown'],
      answer_id:
        'Storyboard adalah sketsa visual adegan per adegan agar kru punya bayangan framing yang sama. Shot list adalah daftar teknis tiap pengambilan gambar (ukuran shot, gerakan kamera, lensa, durasi). Keduanya menghemat waktu syuting secara drastis.',
      answer_en:
        'A storyboard is a visual sketch of scenes so the crew shares one framing vision. A shot list is a technical checklist (shot size, camera move, lens, duration). Both save hours on set.',
      followups_id: ['Jenis ukuran shot', 'Apa itu call sheet?', 'Pergerakan kamera'],
      followups_en: ['Types of shot sizes', 'What is a call sheet?', 'Camera movements']
    },
    {
      id: 'call_sheet',
      keys: ['call sheet', 'jadwal syuting', 'schedule', 'shooting schedule', 'lembar jadwal'],
      answer_id:
        'Call sheet adalah lembar jadwal harian yang dikirim ke kru & pemain H-1 syuting. Isinya: jam hadir (call time), alamat lokasi, nomor adegan yang diambil, info parkir/konsumsi, cuaca, dan kontak darurat.',
      answer_en:
        'A call sheet is the daily production sheet sent the day before shooting. It lists call times, location addresses, scenes scheduled, weather, parking/meals, and emergency contacts.',
      followups_id: ['Tips mengatur budget minim', 'Apa tugas produser?', 'Etika di lokasi syuting'],
      followups_en: ['Low-budget film tips', 'Role of a producer', 'On-set etiquette']
    },
    {
      id: 'budget_minim',
      keys: ['budget minim', 'low budget', 'biaya murah', 'tanpa biaya', 'modal kecil', 'hemat', 'indie'],
      answer_id:
        'Strategi film budget minim: (1) Batasi jumlah lokasi (1–2 lokasi saja), (2) Sedikit karakter, (3) Maksimalkan cahaya matahari + reflektor styrofoam, (4) Pakai HP/kamera yang ada tapi prioritaskan audio yang jernih, dan (5) Buat cerita yang kuat secara emosi.',
      answer_en:
        'Low-budget film strategies: (1) Limit locations (1–2 spots), (2) Small cast, (3) Use natural sunlight + white foam bounce, (4) Shoot with available cameras but prioritize clean audio, and (5) Focus on emotional storytelling.',
      followups_id: ['Tips rekam audio jernih', 'Tips pencahayaan murah', 'Cara bikin film dokumenter'],
      followups_en: ['Clean audio tips', 'Budget lighting tips', 'How to make a documentary']
    },

    // =========================================================================
    // 3. KRU, PENYUTRADARAAN & AKTING
    // =========================================================================
    {
      id: 'sutradara_produser',
      keys: ['sutradara', 'produser', 'director', 'producer', 'tugas sutradara', 'tugas produser', 'peran kru'],
      answer_id:
        'Sutradara (Director) memimpin visi kreatif, penyutradaraan aktor, dan penceritaan visual. Produser (Producer) mengelola pendanaan, jadwal, logistik, perizinan lokasi, serta memastikan produksi selesai tepat waktu.',
      answer_en:
        'The Director leads creative vision, acting performances, and visual storytelling. The Producer manages funding, scheduling, logistics, permits, and keeps production on track.',
      followups_id: ['Apa tugas DoP?', 'Tips directing aktor', 'Apa itu clapperboard?'],
      followups_en: ['What does a DoP do?', 'Directing actors tips', 'What is a clapperboard?']
    },
    {
      id: 'dop_gaffer',
      keys: ['dop', 'director of photography', 'sinematografer', 'gaffer', 'key grip', 'camera person'],
      answer_id:
        'DoP (Director of Photography) bertanggung jawab atas tampilan visual film (framing, lensa, kamera, mood cahaya). Gaffer adalah kepala tata cahaya yang mengeksekusi rencana lampu dari DoP. Key Grip menangani perangkat pendukung seperti tripod, dolly, dan rig.',
      answer_en:
        'The DoP (Director of Photography) designs the film’s visual look (framing, lenses, lighting mood). The Gaffer leads the lighting team, and the Key Grip handles rigging, tripods, dollies, and light modifiers.',
      followups_id: ['Three-point lighting', 'Jenis lensa film', 'Peran sutradara dan produser'],
      followups_en: ['Three-point lighting', 'Film lens types', 'Director vs Producer']
    },
    {
      id: 'directing_aktor',
      keys: ['directing aktor', 'mengarahkan aktor', 'akting', 'acting', 'casting', 'rehearsal', 'latihan'],
      answer_id:
        'Tips mengarahkan aktor: gunakan kata kerja yang bisa dimainkan (playable verbs) seperti "coba yakinkan dia" alih-alih "lebih sedih". Lakukan reading & rehearsal sebelum syuting agar pemain nyaman dan natural di depan kamera.',
      answer_en:
        'Directing actors tip: give playable actions (e.g., "try to convince them") instead of vague results ("be sadder"). Do table reads and rehearsals before shoot day so performances feel natural on camera.',
      followups_id: ['Etika di lokasi syuting', 'Apa itu blocking?', 'Jenis ukuran shot'],
      followups_en: ['On-set etiquette', 'What is blocking?', 'Types of shot sizes']
    },
    {
      id: 'blocking',
      keys: ['blocking', 'posisi aktor', 'pergerakan aktor', 'stage', 'koreografi'],
      answer_id:
        'Blocking adalah penentuan posisi dan pergerakan aktor di dalam frame kamera. Blocking yang bagus membuat adegan tetap dinamis tanpa harus banyak memotong gambar (cut), sekaligus menunjukkan hubungan emosional antar tokoh.',
      answer_en:
        'Blocking is choreographing where actors stand and move inside the frame. Good blocking keeps scenes dynamic with fewer cuts and visually expresses power dynamics between characters.',
      followups_id: ['Aturan 180 derajat', 'Jenis ukuran shot', 'Pergerakan kamera'],
      followups_en: ['180-degree rule', 'Types of shot sizes', 'Camera movements']
    },
    {
      id: 'clapperboard',
      keys: ['clapper', 'clapperboard', 'slate', 'clap', 'sinkronisasi', 'sync'],
      answer_id:
        'Clapperboard (slate) punya 2 fungsi penting: (1) Memberi info visual nomor adegan, shot, dan take agar editor mudah menyortir file, serta (2) Bunyi "klak!" tajamnya dipakai untuk menyinkronkan rekaman audio eksternal dengan gambar video.',
      answer_en:
        'A clapperboard (slate) serves 2 vital purposes: (1) Displaying scene, shot, and take numbers for easy file organization, and (2) Creating a sharp clap sound/frame to sync external audio with video.',
      followups_id: ['Tips rekam audio jernih', 'Etika di lokasi syuting', 'Tahapan produksi film'],
      followups_en: ['Clean audio tips', 'On-set etiquette', 'Film production stages']
    },
    {
      id: 'etika_syuting',
      keys: ['etika', 'set etiquette', 'tata tertib', 'sop syuting', 'disiplin kru'],
      answer_id:
        'Etika penting di lokasi syuting: (1) Datang tepat waktu, (2) Silent/senyap saat sutradara berkata "Roll/Action", (3) Jangan sentuh alat departemen lain tanpa izin, (4) Jaga kebersihan lokasi, dan (5) Selalu prioritaskan keselamatan kru.',
      answer_en:
        'Key on-set etiquette: (1) Arrive on time, (2) Stay silent during "Rolling/Action", (3) Don’t touch other departments’ gear without asking, (4) Leave locations clean, and (5) Always prioritize crew safety.',
      followups_id: ['Apa itu call sheet?', 'Apa itu clapperboard?', 'Peran sutradara dan produser'],
      followups_en: ['What is a call sheet?', 'What is a clapperboard?', 'Director vs Producer']
    },

    // =========================================================================
    // 4. KAMERA, LENSA & SINEMATOGRAFI
    // =========================================================================
    {
      id: 'shot_size',
      keys: ['ukuran shot', 'shot size', 'close up', 'medium shot', 'wide shot', 'extreme close up', 'long shot', 'establishing'],
      answer_id:
        'Ukuran shot dasar: (1) Establishing / Wide Shot: memperlihatkan lokasi & waktu. (2) Full Shot: seluruh badan tokoh. (3) Medium Shot: pinggang ke atas untuk dialog. (4) Close-Up: wajah untuk emosi kuat. (5) Extreme Close-Up: detail mata atau benda penting.',
      answer_en:
        'Basic shot sizes: (1) Establishing/Wide Shot: location & time. (2) Full Shot: head-to-toe. (3) Medium Shot: waist up for dialogue. (4) Close-Up: face for strong emotion. (5) Extreme Close-Up: key details like eyes or props.',
      followups_id: ['Sudut kamera (angle)', 'Pergerakan kamera', 'Aturan 180 derajat'],
      followups_en: ['Camera angles', 'Camera movements', '180-degree rule']
    },
    {
      id: 'camera_angle',
      keys: ['angle', 'sudut kamera', 'low angle', 'high angle', 'eye level', 'dutch angle', 'bird eye', 'over the shoulder', 'ots'],
      answer_id:
        'Sudut kamera membangun psikologi: Eye Level (netral), Low Angle (dari bawah — tokoh tampak kuat/gagah), High Angle (dari atas — tokoh tampak kecil/lemah), Dutch Angle (miring — kesan tegang/gila), dan Over The Shoulder/OTS (dari balik bahu untuk dialog).',
      answer_en:
        'Camera angles build mood: Eye Level (neutral), Low Angle (powerful/dominant), High Angle (small/vulnerable), Dutch Angle (tilted — tension/unease), and Over-the-Shoulder/OTS (classic dialogue perspective).',
      followups_id: ['Jenis ukuran shot', 'Aturan 180 derajat', 'Pergerakan kamera'],
      followups_en: ['Types of shot sizes', '180-degree rule', 'Camera movements']
    },
    {
      id: 'rule_180',
      keys: ['180 derajat', '180 degree', 'axis', 'garis imajiner', 'continuity', 'kontinuitas'],
      answer_id:
        'Aturan 180 Derajat menjaga kontinuitas arah pandang dalam adegan dialog. Buat garis imajiner antar 2 tokoh, lalu letakkan kamera selalu di satu sisi garis tersebut agar penonton tidak bingung siapa sedang melihat ke arah siapa.',
      answer_en:
        'The 180-Degree Rule preserves spatial continuity in dialogue scenes. Draw an imaginary line between two characters and keep the camera on one side of that line so audiences stay oriented.',
      followups_id: ['Jenis ukuran shot', 'Sudut kamera (angle)', 'Tips editing film'],
      followups_en: ['Types of shot sizes', 'Camera angles', 'Film editing tips']
    },
    {
      id: 'camera_movement',
      keys: ['pergerakan kamera', 'camera movement', 'pan', 'tilt', 'dolly', 'zoom', 'gimbal', 'tracking', 'handheld', 'whip pan'],
      answer_id:
        'Gerakan kamera: Pan (menoleh kiri-kanan), Tilt (atas-bawah), Dolly/Track (kamera bergerak fisik mendekat/menjauh agar berdimensi), Handheld (goyang alami untuk ketegangan), dan Gimbal/Steadicam untuk gerakan melayang halus.',
      answer_en:
        'Camera movements: Pan (left-right), Tilt (up-down), Dolly/Track (physically moving for depth), Handheld (natural shake for urgency), and Gimbal/Steadicam for smooth gliding shots.',
      followups_id: ['Setting kamera 24fps', 'Jenis lensa film', 'Komposisi gambar'],
      followups_en: ['Why shoot at 24fps?', 'Film lens types', 'Composition basics']
    },
    {
      id: 'exposure_fps',
      keys: ['exposure', 'iso', 'aperture', 'shutter speed', 'fps', '24fps', '25fps', '60fps', 'frame rate', 'setting kamera', 'bokeh'],
      answer_id:
        'Setting dasar sinematik: gunakan 24fps (atau 25fps di Indonesia) dengan Shutter Speed 2x frame rate (1/50 detik). Pakai 60fps hanya untuk slow motion. Atur Aperture (f/1.8–f/2.8 untuk bokeh) dan jaga ISO serendah mungkin agar minim noise.',
      answer_en:
        'Cinematic camera baseline: shoot at 24fps with shutter speed at double the frame rate (1/50s). Use 60fps only for slow motion. Open Aperture (f/1.8–f/2.8) for bokeh and keep ISO low for clean images.',
      followups_id: ['Apa itu white balance?', 'Jenis lensa film', 'Three-point lighting'],
      followups_en: ['What is white balance?', 'Film lens types', 'Three-point lighting']
    },
    {
      id: 'white_balance',
      keys: ['white balance', 'wb', 'kelvin', 'warm', 'cool', 'suhu warna', 'color temp'],
      answer_id:
        'White Balance (Kelvin) mengatur keakuratan warna putih agar tidak terlalu kuning atau biru. Patokan cepat: cahaya matahari siang ~5600K, lampu tungsten/kuning hangat ~3200K. Selalu kunci WB secara manual saat syuting agar warna konsisten antar take.',
      answer_en:
        'White Balance (measured in Kelvin) keeps whites neutral. Quick baseline: daylight is ~5600K, warm tungsten bulbs are ~3200K. Lock WB manually on set so shots stay consistent.',
      followups_id: ['Apa itu color grading?', 'Setting kamera 24fps', 'Three-point lighting'],
      followups_en: ['What is color grading?', 'Why shoot at 24fps?', 'Three-point lighting']
    },
    {
      id: 'lensa_film',
      keys: ['lensa', 'lens', 'wide lens', 'tele', '50mm', '35mm', '24mm', '85mm', 'prime lens', 'zoom lens', 'focal length'],
      answer_id:
        'Panduan focal length lensa: 16–24mm (wide) untuk ruang luas & pemandangan; 35mm paling serbaguna untuk cerita alami; 50mm mendekati sudut pandang mata manusia; dan 85mm (tele) sangat flattering untuk Close-Up wajah dengan bokeh lembut.',
      answer_en:
        'Lens focal length guide: 16–24mm (wide) for landscapes and tight rooms; 35mm for natural storytelling; 50mm close to human vision; and 85mm (telephoto) for flattering emotional Close-Ups.',
      followups_id: ['Jenis ukuran shot', 'Setting kamera 24fps', 'Komposisi gambar'],
      followups_en: ['Types of shot sizes', 'Why shoot at 24fps?', 'Composition basics']
    },
    {
      id: 'composition',
      keys: ['komposisi', 'composition', 'rule of thirds', 'leading lines', 'headroom', 'looking room', 'symmetry', 'simetri'],
      answer_id:
        'Komposisi dasar agar shot indah: (1) Rule of Thirds (taruh subjek di titik potong grid 3x3), (2) Looking Room (ruang kosong ke arah pandang), (3) Headroom seimbang, dan (4) Leading Lines / Frame within a Frame untuk kedalaman visual.',
      answer_en:
        'Core composition rules: (1) Rule of Thirds, (2) Looking Room in the direction the subject faces, (3) balanced Headroom, and (4) Leading Lines or Frame-within-a-Frame for visual depth.',
      followups_id: ['Jenis ukuran shot', 'Sudut kamera (angle)', 'Tips pencahayaan'],
      followups_en: ['Types of shot sizes', 'Camera angles', 'Lighting tips']
    },
    {
      id: 'hp_sinematik',
      keys: ['pakai hp', 'kamera hp', 'smartphone', 'iphone', 'android', 'film pakai hp', 'mobile filmmaking'],
      answer_id:
        'Tips bikin film sinematik pakai HP: (1) Bersihkan lensa, (2) Kunci fokus & eksposur (AE/AF Lock), (3) Rekam horizontal 24fps/30fps dengan mode Pro/Blackmagic Camera, (4) Pakai tripod/stabilizer murah, dan (5) Gunakan mikrofon eksternal.',
      answer_en:
        'Smartphone filmmaking tips: (1) Wipe the lens clean, (2) Lock focus & exposure (AE/AF Lock), (3) Shoot horizontal at 24fps/30fps using a Pro app, (4) Stabilize with a tripod, and (5) Attach an external mic.',
      followups_id: ['Tips pencahayaan murah', 'Tips rekam audio jernih', 'Software editing'],
      followups_en: ['Budget lighting tips', 'Clean audio tips', 'Editing software']
    },

    // =========================================================================
    // 5. PENCAHAYAAN & AUDIO
    // =========================================================================
    {
      id: 'lighting',
      keys: ['cahaya', 'lighting', 'pencahayaan', 'three point', 'key light', 'fill light', 'backlight', 'rim light', 'lampu'],
      answer_id:
        'Three-Point Lighting terdiri dari: (1) Key Light (cahaya utama pembentuk wajah/subjek), (2) Fill Light atau reflektor (melembutkan bayangan), dan (3) Backlight/Rim Light dari belakang untuk memisahkan subjek dari latar belakang.',
      answer_en:
        'Three-Point Lighting uses: (1) Key Light (main light sculpting the subject), (2) Fill Light or bounce (softens shadows), and (3) Backlight/Rim Light behind the subject to separate them from the background.',
      followups_id: ['Tips pencahayaan murah', 'Apa itu white balance?', 'Color grading'],
      followups_en: ['Budget lighting tips', 'What is white balance?', 'Color grading']
    },
    {
      id: 'lighting_murah',
      keys: ['pencahayaan murah', 'reflektor', 'styrofoam', 'golden hour', 'blue hour', 'cahaya alami', 'natural light'],
      answer_id:
        'Tanpa lampu mahal pun bisa sinematik: syuting dekat jendela dengan tirai tipis sebagai diffuser alami, gunakan papan styrofoam putih sebagai reflektor (pantulan fill light), dan manfaatkan Golden Hour (sekitar jam 06.00–07.30 atau 16.30–17.45).',
      answer_en:
        'No expensive lights needed: shoot near a window with a sheer curtain as soft diffusion, use white foam board as a bounce reflector, and take advantage of Golden Hour for warm cinematic sunlight.',
      followups_id: ['Three-point lighting', 'Tips film budget minim', 'Tips rekam audio jernih'],
      followups_en: ['Three-point lighting', 'Low-budget film tips', 'Clean audio tips']
    },
    {
      id: 'audio',
      keys: ['audio', 'suara', 'sound', 'mikrofon', 'mic', 'boom', 'lavalier', 'clip on', 'jernih', 'noise'],
      answer_id:
        'Aturan emas audio: dekatkan mic sedekat mungkin ke mulut pemain (pakai lavalier/clip-on atau boom mic), matikan kipas angin/AC yang bising saat Take, selalu monitor pakai headphone, dan rekam 30–60 detik Room Tone di setiap lokasi.',
      answer_en:
        'Audio golden rules: keep the mic as close to the speaker as possible (lavalier or boom), turn off noisy fans/AC during takes, monitor with headphones, and record 30–60 seconds of Room Tone at every location.',
      followups_id: ['Apa itu sound design?', 'Apa itu foley?', 'Apa itu clapperboard?'],
      followups_en: ['What is sound design?', 'What is Foley?', 'What is a clapperboard?']
    },
    {
      id: 'sound_design_foley',
      keys: ['sound design', 'foley', 'ambience', 'sfx', 'musik film', 'scoring', 'efek suara'],
      answer_id:
        'Sound design menghidupkan dunia film lewat 3 lapis: Dialog (jelas di tengah), Ambience/SFX (suara lingkungan seperti angin, hujan, atau kota), dan Foley (efek suara buatan seperti langkah kaki, gesekan baju, atau pintu ditutup).',
      answer_en:
        'Sound design brings scenes to life in 3 layers: Dialogue (clear center), Ambience/SFX (world texture like rain, wind, city), and Foley (custom recorded everyday sounds like footsteps or rustling clothes).',
      followups_id: ['Tips rekam audio jernih', 'Tips editing film', 'Apa itu J-Cut dan L-Cut?'],
      followups_en: ['Clean audio tips', 'Film editing tips', 'What are J-Cuts & L-Cuts?']
    },

    // =========================================================================
    // 6. PASCA-PRODUKSI (EDITING & COLOR)
    // =========================================================================
    {
      id: 'editing',
      keys: ['editing', 'edit', 'montase', 'pacing', 'cutting on action', 'transisi', 'potong gambar'],
      answer_id:
        'Tips editing agar mengalir mulus: potong mengikuti gerakan (Cutting on Action), jaga ritme (pacing) sesuai emosi adegan, hindari transisi berlebihan yang mengganggu, dan prioritaskan emosi penonton dibanding pamer efek.',
      answer_en:
        'Smooth editing tips: cut on action, match pacing to the scene’s emotion, avoid distracting transitions, and always prioritize emotional truth over flashy effects.',
      followups_id: ['Apa itu J-Cut dan L-Cut?', 'Software editing', 'Color correction vs grading'],
      followups_en: ['What are J-Cuts & L-Cuts?', 'Editing software', 'Color correction vs grading']
    },
    {
      id: 'jcut_lcut',
      keys: ['j-cut', 'l-cut', 'j cut', 'l cut', 'transisi suara', 'audio bridge'],
      answer_id:
        'J-Cut adalah ketika suara adegan berikutnya masuk lebih dulu sebelum gambarnya muncul (memancing rasa penasaran). L-Cut adalah ketika suara adegan sebelumnya masih terdengar saat gambar sudah pindah ke adegan baru (menjaga alur emosi).',
      answer_en:
        'A J-Cut plays the next scene’s audio before its video appears, pulling viewers forward. An L-Cut lets the previous scene’s audio continue over the new video for smoother emotional flow.',
      followups_id: ['Tips editing film', 'Sound design dan Foley', 'Software editing'],
      followups_en: ['Film editing tips', 'Sound design & Foley', 'Editing software']
    },
    {
      id: 'software_editing',
      keys: ['software editing', 'aplikasi edit', 'premiere', 'davinci', 'capcut', 'final cut', 'after effects'],
      answer_id:
        'Rekomendasi software editing: DaVinci Resolve (versi gratisnya sangat lengkap & standar industri color grading), Adobe Premiere Pro (populer untuk kolaborasi), Final Cut Pro (cepat di Mac), dan CapCut (praktis untuk konten cepat/HP).',
      answer_en:
        'Recommended editing software: DaVinci Resolve (powerful free tier & industry-standard color), Adobe Premiere Pro (great team workflow), Final Cut Pro (fast on Mac), and CapCut (quick mobile/social edits).',
      followups_id: ['Color correction vs grading', 'Tips export video', 'Tips editing film'],
      followups_en: ['Color correction vs grading', 'Video export tips', 'Film editing tips']
    },
    {
      id: 'color_grading',
      keys: ['color grading', 'color correction', 'warna', 'lut', 'log', 'rec 709', 'nuansa warna'],
      answer_id:
        'Color Correction adalah tahap teknis menyamakan eksposur, white balance, dan kontras agar semua shot natural dan seragam. Color Grading adalah tahap kreatif memberi mood (misalnya hangat untuk nostalgia, biru dingin untuk sedih atau thriller).',
      answer_en:
        'Color Correction fixes exposure, white balance, and contrast so shots look natural and matched. Color Grading adds creative mood (e.g., warm tones for nostalgia, cool blues for thriller or melancholy).',
      followups_id: ['Apa itu white balance?', 'Tips export video', 'Software editing'],
      followups_en: ['What is white balance?', 'Video export tips', 'Editing software']
    },
    {
      id: 'export_video',
      keys: ['export', 'render', 'resolusi', 'bitrate', 'mp4', 'h.264', 'aspect ratio', '16:9', '9:16'],
      answer_id:
        'Setting export aman untuk YouTube & festival: Format MP4, Codec H.264, Resolusi 1080p atau 4K, Frame Rate sama dengan saat syuting (24/25fps), Aspect Ratio 16:9 untuk layar lebar (atau 9:16 untuk Reels/TikTok), dan Bitrate 15–25 Mbps untuk 1080p.',
      answer_en:
        'Safe export settings for YouTube & festivals: MP4 container, H.264 codec, 1080p or 4K, match shooting frame rate (24/25fps), 16:9 widescreen (9:16 for vertical), and 15–25 Mbps bitrate for 1080p.',
      followups_id: ['Festival film Indonesia', 'Distribusi film', 'Apa itu LENTERAS?'],
      followups_en: ['Indonesian film festivals', 'Film distribution', 'What is LENTERAS?']
    },

    // =========================================================================
    // 7. DISTRIBUSI & FESTIVAL
    // =========================================================================
    {
      id: 'festival_distribusi',
      keys: ['festival', 'distribusi', 'tayang', 'rilis', 'lomba film', 'kompetisi', 'poster', 'trailer', 'filmfreeway'],
      answer_id:
        'Persiapan kirim ke festival film: siapkan file master kualitas tinggi, subtitle bahasa Inggris (bila perlu), poster resmi, trailer 30–60 detik, logline, dan sinopsis. Gunakan platform seperti FilmFreeway atau ikuti festival kampus/nasional di Indonesia.',
      answer_en:
        'Festival submission checklist: high-quality master file, English subtitles, official poster, 30–60s trailer, logline, and synopsis. Submit through FilmFreeway or local campus/national festivals.',
      followups_id: ['Tips export video', 'Tahapan produksi film', 'Apa itu LENTERAS?'],
      followups_en: ['Video export tips', 'Film production stages', 'What is LENTERAS?']
    },

    // =========================================================================
    // 8. SAPAAN & BANTUAN
    // =========================================================================
    {
      id: 'greeting',
      keys: ['halo', 'hai', 'hello', 'hi', 'assalamualaikum', 'selamat pagi', 'selamat siang', 'selamat sore', 'selamat malam', 'siapa kamu', 'bantuan', 'help'],
      answer_id:
        'Halo! Saya Asisten Pribadi Perfilman LENTERAS. Saya punya 40+ topik panduan seputar film yang siap menjawab lewat suara atau teks: mulai dari ide & naskah, kru, kamera, lensa, pencahayaan, audio, editing, color grading, sampai festival film!',
      answer_en:
        'Hello! I am your LENTERAS Film Personal Assistant. I cover 40+ filmmaking topics ready to answer by voice or text: scripts, crew roles, cameras, lenses, lighting, audio, editing, color grading, and festivals!',
      followups_id: ['Tahapan produksi film', 'Jenis ukuran shot', 'Tips film pakai HP', 'Tips rekam audio jernih'],
      followups_en: ['Film production stages', 'Types of shot sizes', 'Smartphone filming tips', 'Clean audio tips']
    }
  ];

  const Gateway = {
    lang: 'id-ID',
    isListening: false,
    speakAnswers: false,
    knowledgeBase: FILM_KNOWLEDGE_BASE.slice(),
    recognition: null,
    apiEndpoint: null,
    _toastTimer: null,

    /**
     * Normalisasi teks agar pencocokan tahan tanda baca & huruf besar/kecil.
     */
    normalize(text) {
      return String(text || '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    },

    /**
     * Smart keyword & phrase scoring matcher.
     */
    findBestMatch(question) {
      const q = this.normalize(question);
      if (!q) return null;

      let bestItem = null;
      let bestScore = 0;

      for (const item of this.knowledgeBase) {
        let score = 0;
        for (const rawKey of item.keys) {
          const k = this.normalize(rawKey);
          if (!k) continue;
          if (q === k) {
            score += 12;
          } else if (q.includes(k)) {
            score += k.split(' ').length > 1 ? 6 : 3;
          } else {
            const kWords = k.split(' ');
            const hits = kWords.filter((w) => w.length > 3 && q.includes(w)).length;
            if (hits > 0 && hits === kWords.length) {
              score += 4;
            } else if (hits > 0) {
              score += hits * 1;
            }
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestItem = item;
        }
      }

      return bestScore >= 2 ? bestItem : null;
    },

    async resolveAnswer(question) {
      const cleanQ = String(question || '').trim();
      if (!cleanQ) return { text: '', followups: [] };

      if (this.apiEndpoint) {
        try {
          const res = await fetch(this.apiEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: cleanQ, lang: this.lang })
          });
          if (res.ok) {
            const data = await res.json();
            if (data && (data.answer || data.reply)) {
              return {
                text: data.answer || data.reply,
                followups: Array.isArray(data.followups) ? data.followups : []
              };
            }
          }
        } catch (err) {
          console.warn('[LenterasGateway v3] API fallback ke KB lokal:', err.message);
        }
      }

      const matched = this.findBestMatch(cleanQ);
      if (matched) {
        return {
          text: this.lang === 'id-ID' ? matched.answer_id : matched.answer_en,
          followups: this.lang === 'id-ID' ? (matched.followups_id || []) : (matched.followups_en || [])
        };
      }

      return {
        text:
          this.lang === 'id-ID'
            ? `Saya mendengar: "${cleanQ}". Coba gunakan kata kunci film yang lebih spesifik—misalnya: naskah, logline, ukuran shot, lensa, 24fps, lighting, audio, J-Cut, color grading, atau festival film.`
            : `I heard: "${cleanQ}". Try a more specific filmmaking keyword—for example: script, logline, shot size, lens, 24fps, lighting, audio, J-Cut, color grading, or festival.`,
        followups:
          this.lang === 'id-ID'
            ? ['Tahapan produksi film', 'Jenis ukuran shot', 'Tips pencahayaan murah', 'Tips rekam audio jernih', 'Color correction vs grading']
            : ['Film production stages', 'Types of shot sizes', 'Budget lighting tips', 'Clean audio tips', 'Color correction vs grading']
      };
    },

    renderFollowups(followups) {
      try {
        const container = document.querySelector('.chips');
        if (!container || !Array.isArray(followups) || followups.length === 0) return;
        container.innerHTML = '';
        followups.forEach((label) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'chip';
          btn.dataset.q = label;
          btn.textContent = label;
          btn.addEventListener('click', () => this.ask(label));
          container.appendChild(btn);
        });
      } catch (err) {
        console.warn('[LenterasGateway v3] renderFollowups skipped:', err.message);
      }
    },

    speak(text) {
      if (!this.speakAnswers || !('speechSynthesis' in window) || !text) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = this.lang;
        utter.rate = 1.0;
        window.speechSynthesis.speak(utter);
      } catch (err) {
        console.warn('[LenterasGateway v3] TTS error:', err.message);
      }
    },

    appendMessage(text, sender = 'bot') {
      const feed = document.getElementById('chat-feed');
      if (!feed) return;
      const div = document.createElement('div');
      div.className = `msg ${sender}`;

      const label = document.createElement('div');
      label.className = 'msg-label';
      label.textContent =
        sender === 'user'
          ? (this.lang === 'id-ID' ? 'Kamu' : 'You')
          : (this.lang === 'id-ID' ? 'Asisten Film LENTERAS' : 'LENTERAS Film Assistant');

      const body = document.createElement('div');
      body.textContent = text;

      div.appendChild(label);
      div.appendChild(body);
      feed.appendChild(div);
      feed.scrollTop = feed.scrollHeight;
    },

    toast(msg) {
      const el = document.getElementById('toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
    },

    async ask(rawText) {
      const q = String(rawText || '').trim();
      if (!q) return;

      this.appendMessage(q, 'user');
      const input = document.getElementById('text-input');
      if (input) input.value = '';

      const status = document.getElementById('panel-status');
      const prevStatus = status ? status.textContent : '';
      if (status) {
        status.textContent = this.lang === 'id-ID' ? '… Menyiapkan jawaban...' : '… Thinking...';
      }

      const result = await this.resolveAnswer(q);
      this.appendMessage(result.text, 'bot');
      this.renderFollowups(result.followups);
      this.speak(result.text);

      if (status) {
        status.textContent =
          prevStatus || (this.lang === 'id-ID' ? '● Siap — Tanya via Suara/Teks' : '● Ready — Ask by Voice/Text');
      }
      return result.text;
    },

    initSpeech() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      try {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = this.lang;

        this.recognition.onstart = () => {
          this.isListening = true;
          const mic = document.getElementById('btn-mic');
          const status = document.getElementById('panel-status');
          if (mic) mic.classList.add('listening');
          if (status) {
            status.textContent =
              this.lang === 'id-ID' ? '🎙 Mendengarkan... silakan bicara' : '🎙 Listening... please speak';
          }
        };

        this.recognition.onresult = (event) => {
          const transcript = event?.results?.[0]?.[0]?.transcript || '';
          if (transcript) this.ask(transcript);
        };

        this.recognition.onerror = (event) => {
          let msg = 'Terjadi gangguan suara. Coba ulangi atau ketik pertanyaan.';
          if (event?.error === 'not-allowed') msg = 'Izin mikrofon ditolak. Aktifkan izin mic di browser.';
          if (event?.error === 'no-speech') msg = 'Suara belum terdeteksi. Coba bicara lebih dekat.';
          this.toast(msg);
        };

        this.recognition.onend = () => {
          this.isListening = false;
          const mic = document.getElementById('btn-mic');
          const status = document.getElementById('panel-status');
          if (mic) mic.classList.remove('listening');
          if (status) {
            status.textContent =
              this.lang === 'id-ID' ? '● Siap — Tanya via Suara/Teks' : '● Ready — Ask by Voice/Text';
          }
        };
      } catch (err) {
        console.warn('[LenterasGateway v3] Speech init failed:', err.message);
        this.recognition = null;
      }
    },

    toggleMic() {
      if (!this.recognition) {
        this.toast('Browser ini belum mendukung Speech Recognition. Gunakan Chrome atau Edge.');
        return;
      }
      if (this.isListening) {
        try { this.recognition.stop(); } catch (_) {}
      } else {
        try {
          this.recognition.lang = this.lang;
          this.recognition.start();
        } catch (_) {
          this.toast('Mikrofon sedang sibuk. Coba tekan sekali lagi.');
        }
      }
    },

    injectVoiceToggle() {
      const header = document.querySelector('.panel-header');
      if (!header || document.getElementById('btn-tts-toggle')) return;

      const btn = document.createElement('button');
      btn.id = 'btn-tts-toggle';
      btn.type = 'button';
      btn.className = 'lang-btn';
      btn.style.marginLeft = '6px';
      btn.style.border = '1px solid rgba(212,175,55,0.35)';
      btn.textContent = '🔇 Suara';
      btn.title = 'Aktifkan/Matikan balasan suara asisten';
      btn.addEventListener('click', () => {
        this.speakAnswers = !this.speakAnswers;
        btn.textContent = this.speakAnswers ? '🔊 Suara' : '🔇 Suara';
        btn.classList.toggle('active', this.speakAnswers);
        if (!this.speakAnswers && 'speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (_) {}
        }
        this.toast(this.speakAnswers ? 'Balasan suara asisten aktif.' : 'Balasan suara dimatikan.');
      });

      const langToggle = header.querySelector('.lang-toggle');
      if (langToggle) {
        langToggle.appendChild(btn);
      } else {
        header.appendChild(btn);
      }
    },

    bindUI() {
      const replaceNode = (id) => {
        const el = document.getElementById(id);
        if (!el || !el.parentNode) return el;
        const clone = el.cloneNode(true);
        el.parentNode.replaceChild(clone, el);
        return clone;
      };

      const sendBtn = replaceNode('btn-send');
      const input = document.getElementById('text-input');
      if (sendBtn && input) {
        sendBtn.addEventListener('click', () => this.ask(input.value));
      }
      if (input) {
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.ask(input.value);
          }
        });
      }

      const micBtn = replaceNode('btn-mic');
      if (micBtn) {
        micBtn.addEventListener('click', () => this.toggleMic());
      }

      document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.lang-btn[data-lang]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.lang = btn.dataset.lang || 'id-ID';
          if (this.recognition) this.recognition.lang = this.lang;
          this.toast(this.lang === 'id-ID' ? 'Bahasa: Indonesia' : 'Language: English');
        });
      });

      this.injectVoiceToggle();

      this.renderFollowups(
        this.lang === 'id-ID'
          ? ['Tahapan produksi film', 'Jenis ukuran shot', 'Tips film pakai HP', 'Tips rekam audio jernih', 'Color correction vs grading']
          : ['Film production stages', 'Types of shot sizes', 'Smartphone filming tips', 'Clean audio tips', 'Color correction vs grading']
      );

      const targetEntity = document.getElementById('lenteras-target');
      if (targetEntity) {
        targetEntity.addEventListener('targetFound', () => {
          this.toast('Logo LENTERAS terdeteksi! Silakan tanya apa saja seputar film.');
        });
      }
    },

    init(options = {}) {
      if (options.apiEndpoint) this.apiEndpoint = options.apiEndpoint;
      if (Array.isArray(options.knowledgeBase)) this.knowledgeBase = options.knowledgeBase;
      if (options.lang) this.lang = options.lang;
      if (typeof options.speakAnswers === 'boolean') this.speakAnswers = options.speakAnswers;
      this.initSpeech();
      this.bindUI();
      console.log(`[LenterasGateway v3] Ready with ${this.knowledgeBase.length} film Q&A topics.`);
    }
  };

  window.LenterasGateway = Gateway;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Gateway.init());
  } else {
    Gateway.init();
  }
})(window, document);
