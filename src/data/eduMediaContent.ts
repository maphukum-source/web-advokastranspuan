import type { EduArticle, EduVideo } from '../utils/eduMedia';

/**
 * Dedicated illustrations exclusively for Edukasi (Artikel & Video).
 * None of these assets overlap with Galeri J.E.L.I.T.A, Hero, or Cerita Komunitas.
 */
export const EDU_MEDIA_IMAGES = {
  // Video 1: Kisah Perundungan & Harapan Transpuan (5 exclusive full-bleed scenes)
  bullyingAlley: '/src/assets/images/edu_vid_rain_walk_1796149558998.jpg',
  silentMirror: '/src/assets/images/edu_vid_window_rain_1796149562183.jpg',
  cyberHurt: '/src/assets/images/edu_vid_silent_phone_1796149562180.jpg',
  gentleUmbrella: '/src/assets/images/edu_vid_shared_umbrella_1796149563186.jpg',
  dawnHope: '/src/assets/images/edu_vid_morning_hope_1796149564162.jpg',

  // Video 2 & Artikel Edukasi (dedicated educational illustrations)
  dignity: '/src/assets/images/edu_video_scene_dignity_1796148005139.jpg',
  heritage: '/src/assets/images/edu_video_scene_heritage_1796148005034.jpg',
  rights: '/src/assets/images/edu_video_scene_rights_1796148003837.jpg',
  allyship: '/src/assets/images/edu_video_scene_allyship_1796148006088.jpg',
  mentalCare: '/src/assets/images/edu_article_mental_care_1796148006753.jpg',
  digitalSafety: '/src/assets/images/edu_article_digital_safety_1796834574320.jpg',
  housingHealth: '/src/assets/images/edu_article_housing_health_1796834574156.jpg',
} as const;

export const EDU_VIDEOS: EduVideo[] = [
  {
    id: 'kisah-perundungan-harapan',
    title: 'Di Balik Tatapan yang Menyakiti: Kisah Perundungan & Harapan Transpuan',
    tagline:
      'Video edukasi bernarasi lembut dengan musik latar sendu tentang realitas perundungan yang kerap dialami transpuan—dan bagaimana empati kita bisa menjadi ruang aman.',
    topicLabel: 'Video Edukasi Utama · 5 Babak · Musik Latar Sendu',
    durationLabel: '01:00',
    scenes: [
      {
        id: 'bully-1',
        chapterLabel: '01 · Langkah di Bawah Hujan',
        headline: 'Ketika jalan pulang terasa terlalu panjang',
        subtitle:
          'Pernahkah kita membayangkan, bagaimana rasanya berjalan sambil terus menunduk karena tatapan dan bisikan orang sekitar terasa begitu tajam?',
        narration:
          'Pernahkah kita membayangkan, bagaimana rasanya berjalan pulang sambil terus menunduk, hanya karena tatapan dan bisikan di sekitar terasa begitu tajam? Bagi banyak teman transpuan, perundungan kerap datang bahkan saat mereka hanya ingin menjalani hari dengan tenang.',
        durationSec: 12,
        image: EDU_MEDIA_IMAGES.bullyingAlley,
        imageAlt:
          'Ilustrasi cat air seorang transpuan berjalan tenang di bawah hujan senja sambil menggenggam payung bening di gang teduh',
        panFrom: [0.46, 0.48],
        panTo: [0.54, 0.5],
      },
      {
        id: 'bully-2',
        chapterLabel: '02 · Luka yang Disimpan Diam-Diam',
        headline: 'Di balik senyum yang tetap mereka jaga',
        subtitle:
          'Ejekan di jalan, penolakan kerja, dan candaan yang merendahkan sering dianggap sepele—padahal meninggalkan rasa lelah dan luka batin yang dalam.',
        narration:
          'Ejekan di jalan, penolakan saat melamar kerja, hingga candaan yang merendahkan sering kali dianggap sepele oleh sebagian orang. Padahal di balik senyum yang tetap mereka jaga, ada rasa lelah, cemas, dan luka batin yang kerap mereka simpan sendirian di malam hari.',
        durationSec: 12,
        image: EDU_MEDIA_IMAGES.silentMirror,
        imageAlt:
          'Ilustrasi cat air seorang transpuan duduk hening di dekat jendela berhujan sambil memegang setangkai bunga lavender',
        panFrom: [0.53, 0.48],
        panTo: [0.47, 0.51],
      },
      {
        id: 'bully-3',
        chapterLabel: '03 · Gaduh di Layar, Sunyi di Hati',
        headline: 'Kata-kata kasar tetap melukai manusia nyata',
        subtitle:
          'Di dunia maya, komentar sinis sering dilontarkan tanpa melihat manusia di baliknya—padahal perundungan meruntuhkan rasa aman dan melanggar hak asasi.',
        narration:
          'Di dunia maya, kata-kata kasar sering dilemparkan tanpa pernah melihat wajah manusia di baliknya. Setiap komentar yang merendahkan bisa meruntuhkan rasa aman seseorang. Ingatlah, perundungan dan kekerasan tetaplah pelanggaran martabat serta hak asasi manusia.',
        durationSec: 12,
        image: EDU_MEDIA_IMAGES.cyberHurt,
        imageAlt:
          'Ilustrasi cat air sepasang tangan lembut beristirahat di meja kayu di samping ponsel yang dibalik dan secangkir teh hangat saat hujan malam',
        panFrom: [0.48, 0.52],
        panTo: [0.54, 0.48],
      },
      {
        id: 'bully-4',
        chapterLabel: '04 · Payung Kecil Bernama Empati',
        headline: 'Satu sikap lembut dapat menyelamatkan hati',
        subtitle:
          'Tidak ikut menertawakan, memanggil nama dengan hormat, atau sekadar bertanya “apakah kamu baik-baik saja?” dapat menjadi payung teduh di tengah hujan stigma.',
        narration:
          'Namun di tengah derasnya stigma, satu sikap lembut dapat mengubah banyak hal. Tidak ikut menertawakan, memanggil nama pilihan mereka dengan hormat, atau sekadar bertanya, apakah kamu baik-baik saja, dapat menjadi payung teduh yang menguatkan hati seseorang.',
        durationSec: 12,
        image: EDU_MEDIA_IMAGES.gentleUmbrella,
        imageAlt:
          'Ilustrasi cat air seorang sahabat berbagi payung hangat bersama teman transpuan di gang berlentera saat hujan sore',
        panFrom: [0.46, 0.48],
        panTo: [0.54, 0.5],
      },
      {
        id: 'bully-5',
        chapterLabel: '05 · Menuju Pagi yang Aman',
        headline: 'Kamu berhak hidup tenang dan tidak sendiri',
        subtitle:
          'Setiap warga negara berhak hidup tanpa rasa takut dan dilindungi setara oleh hukum. Mari berhenti merundung, dan mulai mendengar dengan hati yang lembut.',
        narration:
          'Setiap manusia berhak hidup tanpa rasa takut dan dilindungi setara di hadapan hukum. Mari berhenti merundung, dan mulai mendengar dengan hati yang lembut. Bila kamu atau temanmu pernah mengalaminya, ingatlah, kamu berharga dan kamu tidak harus berjalan sendiri.',
        durationSec: 12,
        image: EDU_MEDIA_IMAGES.dawnHope,
        imageAlt:
          'Ilustrasi cat air dua sahabat transpuan duduk tenang di bangku taman penuh bunga melati dan lavender menyambut cahaya fajar keemasan',
        panFrom: [0.48, 0.5],
        panTo: [0.54, 0.47],
      },
    ],
  },
  {
    id: 'mengenal-transpuan',
    title: 'Mengenal Transpuan: Martabat, Sejarah & Hak yang Setara',
    tagline:
      'Video edukasi singkat berilustrasi cat air yang menjelaskan siapa transpuan, akar keberagaman Nusantara, dan hak konstitusional yang melindungi semua warga negara.',
    topicLabel: 'Video Pengenalan & Hak · 5 Babak',
    durationLabel: '00:50',
    scenes: [
      {
        id: 'scene-1',
        chapterLabel: '01 · Siapa Transpuan?',
        headline: 'Manusia utuh yang hadir di sekitar kita',
        subtitle:
          'Transpuan adalah perempuan yang ditetapkan laki-laki saat lahir—mereka adalah seniman, pengajar, perawat keluarga, dan warga negara dengan martabat yang utuh.',
        narration:
          'Transpuan adalah perempuan yang ditetapkan laki-laki saat lahir. Sama seperti setiap warga negara lainnya, mereka berkarya sebagai seniman, pekerja, pengajar, dan sahabat yang merawat keluarga dengan martabat yang utuh.',
        durationSec: 10,
        image: EDU_MEDIA_IMAGES.dignity,
        imageAlt:
          'Ilustrasi cat air empat transpuan Indonesia lintas generasi dalam profesi sehari-hari di bawah bunga lavender',
        panFrom: [0.46, 0.48],
        panTo: [0.54, 0.5],
      },
      {
        id: 'scene-2',
        chapterLabel: '02 · Akar Budaya Nusantara',
        headline: 'Keberagaman telah lama tumbuh di Nusantara',
        subtitle:
          'Sejarah dan tradisi berbagai daerah di Indonesia telah lama mengenal keberagaman ekspresi gender sebagai bagian dari kehidupan sosial yang saling menghormati.',
        narration:
          'Keberagaman identitas dan ekspresi bukanlah hal asing bagi bangsa kita. Berbagai tradisi Nusantara sejak lama mengenal ruang perjumpaan yang menjunjung gotong royong dan rasa hormat antarmanusia.',
        durationSec: 10,
        image: EDU_MEDIA_IMAGES.heritage,
        imageAlt:
          'Ilustrasi cat air pendopo Nusantara saat senja dengan motif awan batik lila, bunga melati, dan lentera hangat',
        panFrom: [0.52, 0.52],
        panTo: [0.48, 0.46],
      },
      {
        id: 'scene-3',
        chapterLabel: '03 · Hak Konstitusional',
        headline: 'Setara di hadapan hukum tanpa diskriminasi',
        subtitle:
          'UUD 1945 Pasal 28D ayat 1 menjamin setiap orang berhak atas pengakuan, perlindungan, kepastian hukum yang adil, serta akses layanan publik tanpa diskriminasi.',
        narration:
          'Undang-Undang Dasar 1945 Pasal 28 D ayat 1 menegaskan bahwa setiap orang berhak atas pengakuan, perlindungan, dan perlakuan yang sama di hadapan hukum, termasuk hak atas identitas kependudukan, layanan kesehatan, dan rasa aman.',
        durationSec: 10,
        image: EDU_MEDIA_IMAGES.rights,
        imageAlt:
          'Ilustrasi cat air timbangan keadilan emas di atas buku UUD 1945 yang dikelilingi bunga lavender',
        panFrom: [0.5, 0.45],
        panTo: [0.5, 0.53],
      },
      {
        id: 'scene-4',
        chapterLabel: '04 · Menjadi Sekutu Aman',
        headline: 'Ruang aman dimulai dari sikap sehari-hari',
        subtitle:
          'Memanggil nama pilihan dengan hormat, mendengarkan tanpa menghakimi, dan menolak ejekan adalah langkah nyata membangun lingkungan yang aman.',
        narration:
          'Menciptakan ruang aman bisa dimulai hari ini. Panggil nama pilihan teman transpuan dengan hormat, dengarkan cerita mereka tanpa menghakimi, dan jangan ikut menyebarkan ejekan atau stigma.',
        durationSec: 10,
        image: EDU_MEDIA_IMAGES.allyship,
        imageAlt:
          'Ilustrasi cat air keluarga dan sahabat berbagai usia berbagi teh hangat di beranda rumah yang ramah',
        panFrom: [0.46, 0.5],
        panTo: [0.54, 0.48],
      },
      {
        id: 'scene-5',
        chapterLabel: '05 · Ruang Aman Bersama',
        headline: 'Tidak ada yang harus berjalan sendirian',
        subtitle:
          'Melalui J.E.L.I.T.A dan jaringan pendampingan hukum serta konseling psikososial, kita merawat harapan menuju Indonesia yang inklusif dan bebas kekerasan.',
        narration:
          'Tidak ada satu pun orang yang seharusnya berjalan sendirian menghadapi diskriminasi. Melalui J.E.L.I.T.A dan layanan pendampingan gratis serta rahasia, mari merawat ruang aman bagi semua.',
        durationSec: 10,
        image: EDU_MEDIA_IMAGES.dawnHope,
        imageAlt:
          'Ilustrasi cat air dua sahabat transpuan duduk hangat di taman bunga lavender dan melati saat cahaya pagi menyapa',
        panFrom: [0.5, 0.46],
        panTo: [0.5, 0.52],
      },
    ],
  },
];

export const EDU_ARTICLES: EduArticle[] = [
  {
    id: 'mengenal-transpuan-utuh',
    category: 'dasar-inklusi',
    categoryLabel: 'Dasar & Inklusi',
    title: 'Mengenal Transpuan dengan Utuh: Identitas, Istilah yang Hormat, dan Fakta Sehari-hari',
    summary:
      'Penjelasan jernih mengenai arti transpuan, perbedaan identitas dan ekspresi gender, serta cara berkomunikasi yang menghargai martabat manusia.',
    readingTime: '5 menit baca',
    author: 'Tim Edukasi J.E.L.I.T.A',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.dignity,
    imageAlt:
      'Ilustrasi cat air empat transpuan Indonesia dalam aktivitas sehari-hari penuh kehangatan',
    imageCaption:
      'Ilustrasi — Kehidupan sehari-hari transpuan lintas generasi sebagai bagian utuh dari masyarakat.',
    keyTakeaways: [
      'Istilah “transpuan” (transgender perempuan) adalah sebutan yang sopan dan menghormati martabat.',
      'Identitas gender adalah penghayatan batin seseorang atas dirinya, berbeda dengan orientasi seksual.',
      'Memanggil nama pilihan dan menyapa dengan ramah adalah bentuk penghormatan paling sederhana.',
      'Keberagaman ekspresi gender telah lama hadir dalam sejarah dan budaya Nusantara.',
    ],
    sections: [
      {
        heading: 'Apa arti istilah transpuan?',
        paragraphs: [
          'Kata “transpuan” merupakan gabungan dari “transgender” dan “perempuan”. Istilah ini merujuk pada perempuan yang saat lahir ditetapkan berjenis kelamin laki-laki berdasarkan ciri biologis semata, namun dalam perjalanan hidupnya menghayati dan menjalani identitas dirinya sebagai perempuan.',
          'Menggunakan istilah “transpuan” adalah bentuk penghormatan terhadap martabat manusia. Banyak anggota komunitas memilih istilah ini untuk menggantikan sebutan lama yang kerap disertai ejekan atau stigma negatif di ruang publik.',
        ],
      },
      {
        heading: 'Membedakan identitas gender, ekspresi gender, dan orientasi seksual',
        paragraphs: [
          'Sering kali kesalahpahaman muncul karena tiga konsep yang berbeda disamakan begitu saja. Memahaminya secara sederhana membantu kita berbicara dengan lebih jernih dan empatik:',
        ],
        bullets: [
          'Identitas gender: rasa dan keyakinan mendalam seseorang tentang dirinya sendiri sebagai perempuan, laki-laki, atau identitas lainnya.',
          'Ekspresi gender: cara seseorang menampilkan diri melalui pakaian, gaya rambut, suara, dan bahasa tubuh sehari-hari.',
          'Orientasi seksual: ketertarikan emosional atau romantis seseorang terhadap orang lain—hal ini terpisah dari identitas gendernya.',
        ],
      },
      {
        heading: 'Etika sederhana dalam pergaulan sehari-hari',
        paragraphs: [
          'Anda tidak perlu menghafal banyak istilah rumit untuk bersikap inklusif. Mulailah dengan memanggil nama yang digunakan oleh teman transpuan Anda, hindari mengajukan pertanyaan yang terlalu pribadi tentang tubuh atau masa lalu mereka, serta perlakukan mereka setara sebagaimana Anda ingin diperlakukan.',
          'Ketika kita melihat transpuan sebagai pribadi yang utuh—seorang tetangga, perupa, pekerja, sahabat, atau anggota keluarga—prasangka perlahan berganti menjadi rasa saling percaya.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Bagaimana cara berkomunikasi yang hormat dan inklusif dengan teman transpuan di lingkungan kerja atau kampus?',
  },
  {
    id: 'hak-konstitusional-layanan-publik',
    category: 'hak-hukum',
    categoryLabel: 'Hak & Hukum',
    title: 'Hak Konstitusional, KTP-el & Akses Layanan Publik bagi Transpuan di Indonesia',
    summary:
      'Memahami perlindungan UUD 1945 Pasal 28D, hak kepemilikan KTP-el dan BPJS, serta perlindungan hukum ketika menghadapi diskriminasi atau kekerasan.',
    readingTime: '6 menit baca',
    author: 'Divisi Advokasi & Bantuan Hukum',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.rights,
    imageAlt:
      'Ilustrasi cat air timbangan keadilan emas dan buku UUD 1945 yang dikelilingi bunga lavender',
    imageCaption:
      'Ilustrasi — Setiap warga negara setara di hadapan konstitusi dan berhak atas layanan publik.',
    keyTakeaways: [
      'UUD 1945 Pasal 28D ayat 1 menjamin perlakuan yang sama di hadapan hukum bagi setiap warga negara.',
      'Transpuan berhak memiliki KTP-el, Kartu Keluarga, dan kepesertaan BPJS Kesehatan melalui layanan Dukcapil.',
      'UU No. 12 Tahun 2022 (UU TPKS) melindungi korban kekerasan seksual atas pendampingan dan pemulihan tanpa diskriminasi.',
      'Pendampingan hukum gratis tersedia jika terjadi penolakan layanan publik atau pemeriksaan yang tidak sesuai prosedur.',
    ],
    sections: [
      {
        heading: 'Jaminan kesetaraan di dalam konstitusi',
        paragraphs: [
          'Pasal 28D ayat 1 UUD 1945 secara tegas menyatakan bahwa setiap orang berhak atas pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil serta perlakuan yang sama di hadapan hukum. Pasal 28I ayat 2 juga menjamin hak setiap orang untuk bebas dari perlakuan yang bersifat diskriminatif atas dasar apa pun.',
          'Artinya, identitas atau penampilan seseorang tidak pernah mengurangi kedudukannya sebagai warga negara Indonesia yang wajib dilindungi oleh negara.',
        ],
      },
      {
        heading: 'Hak atas administrasi kependudukan (KTP-el) dan layanan kesehatan',
        paragraphs: [
          'Tanpa KTP-el, banyak transpuan sebelumnya kesulitan mengakses BPJS Kesehatan, rekening bank, hingga bantuan sosial. Dalam beberapa tahun terakhir, Direktorat Jenderal Dukcapil bersama organisasi komunitas di berbagai daerah—termasuk Yogyakarta—telah membuka fasilitasi perekaman KTP-el bagi warga transpuan.',
          'Jika Anda atau teman Anda masih terkendala berkas kependudukan atau mengalami penolakan di fasilitas kesehatan, paralegal komunitas dan jaringan LBH dapat membantu membuat surat pendampingan serta mediasi administratif.',
        ],
        bullets: [
          'Simpan salinan digital KK, akta lahir, atau surat keterangan domisili yang dimiliki saat ini.',
          'Hubungi jaringan komunitas setempat untuk informasi jadwal perekaman jemput bola Dukcapil.',
          'Catat nama petugas, waktu, dan alasan apabila terjadi penolakan layanan publik secara sepihak.',
        ],
      },
      {
        heading: 'Perlindungan hukum saat mengalami kekerasan',
        paragraphs: [
          'Bila mengalami kekerasan fisik, kekerasan seksual, pemerasan, atau perundungan daring, Anda berhak mendapatkan layanan medis (termasuk visum et repertum), pendampingan hukum gratis, dan perlindungan kerahasiaan identitas. UU No. 12 Tahun 2022 tentang Tindak Pidana Kekerasan Seksual (UU TPKS) dan UU Perlindungan Saksi dan Korban menegaskan hak korban atas penanganan dan pemulihan tanpa penghakiman.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Apa saja langkah dan dasar hukum jika saya mengalami penolakan layanan publik atau ingin mengurus pendampingan KTP-el?',
  },
  {
    id: 'merawat-kesehatan-mental-stigma',
    category: 'kesehatan-mental',
    categoryLabel: 'Kesehatan Mental',
    title: 'Merawat Kesehatan Mental & Pulih dari Stigma Sosial',
    summary:
      'Mengenali kelelahan batin akibat stres minoritas, latihan pernapasan dan grounding sederhana, serta kapan saatnya mencari konseling afirmatif.',
    readingTime: '5 menit baca',
    author: 'Tim Konseling Psikososial',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.mentalCare,
    imageAlt:
      'Ilustrasi cat air meja jendela pagi yang teduh dengan teh hangat, buku jurnal, dan bunga melati serta lavender',
    imageCaption:
      'Ilustrasi — Memberi ruang teduh untuk bernapas, menulis, dan memulihkan tenaga batin.',
    keyTakeaways: [
      'Kewaspadaan terus-menerus akibat stigma (stres minoritas) adalah reaksi wajar tubuh, bukan kelemahan pribadi.',
      'Teknik grounding 5-4-3-2-1 membantu menenangkan sistem saraf saat cemas atau terpicu.',
      'Memiliki 1–2 orang terpercaya dan kelompok dukungan sebaya sangat mengurangi rasa kesepian.',
      'Layanan konseling psikososial afirmatif tersedia secara rahasia dan tanpa penghakiman.',
    ],
    sections: [
      {
        heading: 'Mengenali dampak stres minoritas pada tubuh dan pikiran',
        paragraphs: [
          'Hidup di tengah lingkungan yang terkadang menatap sinis atau menuntut penjelasan berulang membuat tubuh terus berada dalam mode siaga. Dalam psikologi, tekanan kronis yang dialami kelompok rentan akibat stigma dan diskriminasi ini dikenal sebagai stres minoritas (minority stress).',
          'Gejalanya sering muncul perlahan: sulit tidur nyenyak, dada terasa sesak saat berada di ruang publik, mudah lelah meski tidak bekerja berat, atau munculnya rasa bersalah yang tidak beralasan. Mengenali tanda-tanda ini adalah langkah awal yang berani untuk mulai merawat diri.',
        ],
      },
      {
        heading: 'Latihan grounding sederhana saat kecemasan datang',
        paragraphs: [
          'Ketika ingatan buruk atau komentar menyakitkan memicu detak jantung cepat, coba lakukan jeda dua menit dengan metode 5-4-3-2-1 untuk membawa perhatian kembali ke saat ini:',
        ],
        bullets: [
          'Tarik napas pelan 4 hitungan, tahan 2 hitungan, lalu embuskan 6 hitungan melalui mulut.',
          'Sebutkan dalam hati 5 benda yang terlihat di sekitar Anda dan 4 permukaan yang bisa Anda sentuh.',
          'Dengarkan 3 suara terdekat, kenali 2 aroma lembut (misal teh atau minyak kayu putih), dan ucapkan 1 kalimat tenang untuk diri sendiri: “Saat ini aku berada di tempat yang aman.”',
        ],
      },
      {
        heading: 'Mencari ruang dengar yang aman dan afirmatif',
        paragraphs: [
          'Pemulihan tidak harus dijalani sendirian. Menulis jurnal harian, membatasi paparan kolom komentar negatif di media sosial, serta bergabung dalam kelompok dukungan sebaya dapat membantu menumbuhkan kembali rasa berharga.',
          'Jika rasa berat berlangsung lebih dari dua minggu atau mengganggu keseharian, ajukan sesi konseling psikososial gratis bersama konselor ramah transpuan melalui formulir rahasia di situs ini.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Saya sering merasa cemas dan lelah karena stigma di lingkungan sekitar. Bagaimana cara mengakses konseling psikososial yang aman?',
  },
  {
    id: 'panduan-keluarga-sekutu-aman',
    category: 'sekutu-keluarga',
    categoryLabel: 'Sekutu & Keluarga',
    title: 'Panduan Keluarga & Teman: Menjadi Ruang Aman yang Nyata',
    summary:
      'Langkah konkret bagi orang tua, saudara, rekan kerja, dan sahabat untuk mendengarkan dengan hangat serta melindungi teman transpuan dari perundungan.',
    readingTime: '5 menit baca',
    author: 'Jaringan Dukungan Sebaya & Keluarga',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.allyship,
    imageAlt:
      'Ilustrasi cat air keluarga dan sahabat duduk bersama di beranda rumah menikmati teh hangat dan obrolan penuh empati',
    imageCaption:
      'Ilustrasi — Meja obrolan yang hangat menjadi jembatan awal penerimaan dan rasa aman.',
    keyTakeaways: [
      'Penerimaan keluarga adalah faktor pelindung terkuat bagi kesehatan mental dan keselamatan transpuan.',
      'Wajar jika keluarga butuh waktu untuk belajar—yang terpenting adalah tetap membuka pintu kasih dan dialog.',
      'Jangan membocorkan identitas teman (outing) tanpa persetujuannya demi menjaga keamanannya.',
      'Saat melihat ejekan atau pelecehan, Anda bisa mengalihkan situasi dan menemani korban ke tempat aman.',
    ],
    sections: [
      {
        heading: 'Ketika anggota keluarga atau sahabat membuka diri',
        paragraphs: [
          'Ketika seorang anak, adik, atau sahabat memberanikan diri berbicara jujur tentang identitasnya, itu berarti ia sangat mempercayai Anda. Anda tidak harus langsung memahami segalanya pada hari pertama.',
          'Kalimat sederhana seperti “Terima kasih sudah percaya bercerita padaku. Aku mungkin masih perlu belajar banyak, tetapi aku tetap menyayangimu dan ingin kamu aman” jauh lebih berarti daripada perdebatan panjang.',
        ],
      },
      {
        heading: 'Empat kebiasaan sekutu yang membawa dampak nyata',
        paragraphs: [
          'Menjadi sekutu (ally) bukan tentang kesempurnaan, melainkan kesediaan hadir secara konsisten:',
        ],
        bullets: [
          'Jaga kerahasiaan: tanyakan kepada teman Anda kepada siapa saja ia merasa nyaman membuka diri.',
          'Perbaiki kesalahan dengan ringan: jika sempat keliru menyebut nama, cukup minta maaf singkat, perbaiki, lalu lanjutkan percakapan tanpa drama.',
          'Hentikan lelucon merendahkan: di tongkrongan atau grup pesan, berani berkata “jangan bercanda soal itu” membantu mengubah norma sosial.',
          'Dukung kemandirian: apresiasi karya, usaha kecil, dan keterlibatan teman transpuan dalam kegiatan sosial maupun seni.',
        ],
      },
      {
        heading: 'Menemani saat situasi tidak aman',
        paragraphs: [
          'Jika Anda menyaksikan perundungan di ruang publik, utamakan keselamatan bersama. Anda dapat berpura-pura mengenal korban, mengajaknya berpindah ke tempat ramai, menanyakan apakah ia butuh ditemani pulang, atau membantu mencatat ciri kejadian bila kelak dibutuhkan untuk pendampingan hukum.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Bagaimana cara saya sebagai anggota keluarga atau teman mendukung saudara transpuan agar ia merasa aman dan diterima?',
  },
  {
    id: 'keamanan-digital-anti-doxxing',
    category: 'hak-hukum',
    categoryLabel: 'Hak & Hukum',
    title: 'Keamanan Digital & Menghadapi Kekerasan Berbasis Gender Online (KBGO)',
    summary:
      'Panduan melindungi privasi akun media sosial, menghadapi doxxing dan ancaman penyebaran data pribadi, serta mengumpulkan bukti digital yang sah secara hukum.',
    readingTime: '6 menit baca',
    author: 'Tim Keamanan Digital & Paralegal',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.digitalSafety,
    imageAlt:
      'Ilustrasi cat air meja kerja tenang dengan gembok kristal ungu bercahaya di atas ponsel, buku catatan, teh hangat, dan bunga lavender',
    imageCaption:
      'Ilustrasi — Merawat ketenangan ruang digital dengan perlindungan privasi dan dokumentasi bukti yang aman.',
    keyTakeaways: [
      'Penyebaran data pribadi tanpa izin (doxxing), ancaman, atau penyebaran konten intim non-konsensual dapat diproses hukum melalui UU TPKS dan UU Perlindungan Data Pribadi.',
      'Aktifkan autentikasi dua faktor (2FA) dan pisahkan email pendaftaran media sosial dari email pribadi penting.',
      'Simpan bukti tangkapan layar lengkap bersama tautan URL profil pelaku, tanggal, dan jam kejadian sebelum memblokir akun pelaku.',
      'Jangan membalas provokasi atau membayar pemerasan—segera hubungi pendamping hukum atau SAFEnet / tim advokasi kami.',
    ],
    sections: [
      {
        heading: 'Mengenali bentuk KBGO dan doxxing yang sering menyasar transpuan',
        paragraphs: [
          'Kekerasan Berbasis Gender Online (KBGO) mencakup perundungan massal di kolom komentar, penyebaran alamat rumah atau nomor telepon tanpa izin (doxxing), pemerasan daring, hingga pembuatan akun palsu untuk merusak reputasi seseorang.',
          'Meski terjadi di layar ponsel, dampak KBGO sangat nyata terhadap keselamatan fisik, pekerjaan, dan kesehatan mental penyintas. Hukum Indonesia melalui UU No. 12 Tahun 2022 (UU TPKS) Pasal 14 tentang kekerasan seksual berbasis elektronik serta UU Pelindungan Data Pribadi (UU PDP) memberi dasar hukum untuk melindungi korban.',
        ],
      },
      {
        heading: 'Langkah cepat saat mengalami ancaman atau penyebaran data pribadi',
        paragraphs: [
          'Ketika serangan daring terjadi, wajar jika muncul rasa panik. Tarik napas sejenak, lalu lakukan urutan penyelamatan akun dan bukti berikut:',
        ],
        bullets: [
          'Ambil tangkapan layar (screenshot) utuh yang memperlihatkan nama pengguna, URL profil, isi pesan/komentar, dan stempel waktu sebelum menghapus atau memblokir pelaku.',
          'Ubah pengaturan privasi akun menjadi privat sementara, matikan penandaan lokasi (geotagging) pada foto, dan aktifkan verifikasi dua langkah (2FA).',
          'Minta bantuan satu teman terpercaya untuk memantau atau mengarsipkan unggahan berbahaya agar Anda bisa beristirahat dari layar.',
          'Simpan seluruh arsip bukti di folder cloud terpisah dan konsultasikan langkah pelaporan atau takedown konten dengan tim pendamping hukum kami.',
        ],
      },
      {
        heading: 'Kebiasaan harian menjaga ruang digital tetap aman',
        paragraphs: [
          'Gunakan kata sandi yang berbeda untuk setiap akun penting, hindari mengunggah foto identitas resmi atau detail jalan di sekitar tempat tinggal, serta aktifkan pesan sementara (disappearing messages) saat berkoordinasi mengenai informasi sensitif.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Saya mengalami doxxing atau ancaman di media sosial. Bagaimana cara menyimpan bukti digital dan melaporkannya dengan aman?',
  },
  {
    id: 'hak-hunian-layanan-kesehatan-inklusif',
    category: 'hak-hukum',
    categoryLabel: 'Hak & Hukum',
    title: 'Hak Atas Hunian Aman, BPJS & Akses Layanan Kesehatan Afirmatif',
    summary:
      'Memahami hak penyewa kos/kontrakan saat menghadapi pengusiran sepihak, cara mengurus kepesertaan BPJS Kesehatan, dan hak layanan medis tanpa stigma.',
    readingTime: '6 menit baca',
    author: 'Divisi Advokasi & Layanan Sosial',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.housingHealth,
    imageAlt:
      'Ilustrasi cat air meja beranda rumah Indonesia dengan kunci berpita lavender, kartu jaminan kesehatan, buku catatan, dan vas melati serta lavender',
    imageCaption:
      'Ilustrasi — Tempat tinggal yang aman dan akses kesehatan yang manusiawi adalah hak dasar setiap warga.',
    keyTakeaways: [
      'Pemilik hunian tidak berhak menyita barang pribadi, menahan KTP, atau mengusir penyewa secara mendadak dengan intimidasi.',
      'Setiap warga pemegang NIK berhak mendaftar BPJS Kesehatan (termasuk skema PBI/gratis bagi warga kurang mampu melalui pendataan Dinas Sosial).',
      'Pasien berhak atas kerahasiaan rekam medis dan pelayanan kesehatan tanpa perlakuan merendahkan sesuai UU Kesehatan.',
      'Jika mengalami penolakan di fasilitas kesehatan atau ancaman pengusiran, hubungi paralegal komunitas untuk mediasi dan rujukan rumah singgah.',
    ],
    sections: [
      {
        heading: 'Hak penyewa saat menghadapi ancaman pengusiran sepihak',
        paragraphs: [
          'Tempat tinggal yang layak adalah kebutuhan dasar untuk hidup aman. Apabila terjadi perselisihan dengan pengelola kos atau lingkungan sekitar, pengusiran sepihak disertai ancaman, penyitaan barang, atau pemaksaan keluar malam hari melanggar prinsip hak asasi dan perjanjian sewa.',
          'Simpan bukti pembayaran sewa bulanan (struk transfer atau kuitansi) dan kesepakatan awal di pesan WhatsApp. Jika diminta pindah secara mendadak, Anda berhak meminta tenggat waktu yang wajar serta didampingi teman atau paralegal saat mengambil barang pribadi.',
        ],
        bullets: [
          'Jangan menyerahkan KTP asli sebagai jaminan tetap; cukup berikan fotokopi atau foto dengan tanda air “Untuk keperluan administrasi kos”.',
          'Hubungi hotline kami segera jika membutuhkan rujukan rumah singgah sementara.',
        ],
      },
      {
        heading: 'Mengakses BPJS Kesehatan dan klinik ramah transpuan',
        paragraphs: [
          'Banyak teman transpuan menunda pemeriksaan dokter karena khawatir mendapat pertanyaan yang menyudutkan di meja pendaftaran. Padahal UU Kesehatan menegaskan setiap orang berhak memperoleh pelayanan kesehatan yang aman, bermutu, dan non-diskriminatif.',
          'Melalui jejaring komunitas di Yogyakarta dan berbagai kota lain, tersedia daftar puskesmas serta klinik mitra yang telah mengikuti pelatihan layanan ramah keragaman gender, termasuk pendampingan pendaftaran BPJS PBI bagi warga yang belum memiliki jaminan kesehatan.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Bagaimana langkah hukum jika saya menghadapi pengusiran sepihak dari kos atau ingin rujukan klinik ramah transpuan dan BPJS?',
  },
  {
    id: 'jejak-keberagaman-budaya-nusantara',
    category: 'dasar-inklusi',
    categoryLabel: 'Dasar & Inklusi',
    title: 'Jejak Keberagaman Gender dalam Sejarah & Budaya Nusantara',
    summary:
      'Menengok kembali warisan sosial dan budaya di berbagai wilayah Indonesia yang sejak lama mengenal keberagaman ekspresi gender dengan penuh hormat.',
    readingTime: '5 menit baca',
    author: 'Tim Riset & Budaya J.E.L.I.T.A',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.heritage,
    imageAlt:
      'Ilustrasi cat air pendopo Nusantara saat senja dengan motif awan batik lila, bunga melati, dan lentera hangat',
    imageCaption:
      'Ilustrasi — Tradisi Nusantara menyimpan sejarah panjang ruang perjumpaan yang menghargai keberagaman manusia.',
    keyTakeaways: [
      'Keberagaman identitas dan ekspresi gender bukanlah fenomena baru di Indonesia, melainkan bagian dari sejarah sosial Nusantara.',
      'Di berbagai daerah—seperti tradisi Bugis, kesenian rakyat Jawa, hingga ruang seni pertunjukan—keberagaman peran sosial telah lama hadir.',
      'Semangat gotong royong dan tepa selira adalah akar budaya Indonesia yang sejalan dengan penghormatan hak asasi manusia.',
      'Memahami sejarah membantu masyarakat melihat transpuan sebagai bagian sah dari tenunan budaya bangsa.',
    ],
    sections: [
      {
        heading: 'Keberagaman yang berakar di tanah sendiri',
        paragraphs: [
          'Sering kali beredar anggapan keliru bahwa keberadaan transpuan adalah hal asing yang baru muncul di era modern. Padahal catatan sejarah dan antropologi Nusantara menunjukkan bahwa berbagai masyarakat adat dan kesenian rakyat di Indonesia telah mengenal ragam ekspresi gender selama berabad-abad.',
          'Di Sulawesi Selatan, masyarakat Bugis secara tradisional mengenal lima peran gender dalam kehidupan sosial dan spiritualnya. Di Jawa, kesenian ludruk, lengger, dan berbagai sanggar seni tradisional juga menjadi ruang ekspresi penting yang dihormati penontonnya dari generasi ke generasi.',
        ],
      },
      {
        heading: 'Merawat kembali nilai tepa selira di masa kini',
        paragraphs: [
          'Nilai luhur “tepa selira”—kemampuan merasakan apa yang dirasakan orang lain—mengajarkan kita untuk tidak melukai sesama hanya karena perbedaan. Saat kita membuka ruang belajar yang jujur tentang sejarah dan kemanusiaan, kita sedang merawat Indonesia yang lebih teduh bagi semua warganya.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Bisakah ceritakan lebih lanjut tentang sejarah keberagaman gender di Nusantara dan bagaimana menjelaskannya secara santun ke masyarakat?',
  },
  {
    id: 'pemulihan-trauma-dan-dukungan-sebaya',
    category: 'kesehatan-mental',
    categoryLabel: 'Kesehatan Mental',
    title: 'Langkah Pulih Setelah Pengalaman Kekerasan & Peran Kelompok Sebaya',
    summary:
      'Memahami respons trauma pada tubuh, cara membangun rencana perawatan diri harian, dan manfaat penyembuhan melalui seni serta kelompok dukungan sebaya.',
    readingTime: '6 menit baca',
    author: 'Tim Konseling & Pemulihan Komunitas',
    publishedDate: 'Edisi 2026',
    image: EDU_MEDIA_IMAGES.dawnHope,
    imageAlt:
      'Ilustrasi cat air dua sahabat transpuan duduk tenang di bangku taman penuh melati dan lavender menyambut cahaya fajar keemasan',
    imageCaption:
      'Ilustrasi — Pemulihan berjalan pelan dan lebih ringan saat ada sahabat yang menemani tanpa terburu-buru.',
    keyTakeaways: [
      'Mimpi buruk, mudah terkejut, atau mati rasa setelah peristiwa kekerasan adalah respons alami otak melindungi diri—bukan kesalahan Anda.',
      'Pemulihan tidak bersifat linear; ada hari-hari yang terasa kuat dan ada hari ketika Anda hanya perlu beristirahat.',
      'Ekspresi kreatif seperti melukis, menulis puisi, dan berkumpul bersama teman sebaya membantu melepas beban emosional secara aman.',
      'Anda dapat menjadwalkan sesi konseling psikososial gratis kapan pun merasa siap.',
    ],
    sections: [
      {
        heading: 'Memahami reaksi tubuh setelah peristiwa yang mengancam',
        paragraphs: [
          'Setelah menghadapi pengusiran, kekerasan fisik, atau perundungan berat, tubuh sering tetap berada dalam kondisi siaga meskipun bahaya sudah berlalu. Anda mungkin merasa sulit berkonsentrasi, enggan bertemu orang baru, atau tiba-tiba sedih tanpa pemicu yang jelas.',
          'Hal pertama yang penting diingat: Anda tidak rusak dan Anda tidak bersalah atas kekerasan yang menimpa Anda. Reaksi tersebut adalah cara tubuh berusaha menjaga Anda tetap selamat.',
        ],
      },
      {
        heading: 'Merangkai jangkar ketenangan harian dan dukungan sebaya',
        paragraphs: [
          'Mulailah dari langkah-langkah paling kecil yang terasa sanggup dilakukan hari ini:',
        ],
        bullets: [
          'Jaga ritme dasar tubuh: minum air cukup, makan teratur meski porsi kecil, dan beri waktu tidur tanpa layar ponsel sebelum terlelap.',
          'Salurkan emosi lewat medium aman: mencoret-coret warna cat air, menulis puisi di buku catatan, atau mendengarkan musik lembut.',
          'Hadir di kelompok dukungan sebaya J.E.L.I.T.A: Anda boleh datang hanya untuk duduk dan mendengarkan terlebih dahulu tanpa dipaksa bercerita.',
        ],
      },
      {
        heading: 'Kapan perlu menjangkau konselor profesional',
        paragraphs: [
          'Apabila rasa takut, sedih, atau keputusasaan terus menetap dan membuat aktivitas sehari-hari terasa sangat berat, jangan menanggungnya sendirian. Konselor psikososial kami siap mendampingi secara rahasia, gratis, dan sepenuhnya menghormati identitas Anda.',
        ],
      },
    ],
    suggestedChatPrompt:
      'Saya pernah mengalami kejadian traumatis dan masih sering cemas. Bagaimana cara ikut kelompok dukungan sebaya atau konseling gratis?',
  },
];
