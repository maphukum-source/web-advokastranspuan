import type { HelpTopic } from '../utils/advocacy';

export interface ServiceItem {
  number: string;
  title: HelpTopic;
  description: string;
}

export interface EducationItem {
  id: string;
  icon: 'law' | 'book' | 'play' | 'bulb';
  title: string;
  summary: string;
  actionType: 'modal' | 'faq';
  readingTime: string;
  sections: { heading: string; body: string; bullets?: string[] }[];
}

export interface StoryIllustration {
  src: string;
  alt: string;
  caption: string;
  position?: string;
}

export interface StoryChapter {
  subheading: string;
  paragraphs: string[];
  illustration?: StoryIllustration;
  pullQuote?: string;
}

export interface CommunityStory {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  readingTime: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  imagePosition: string;
  kbClass: 'story-kb-1' | 'story-kb-2' | 'story-kb-3';
  authorNote: string;
  paragraphs: string[];
  chapters: StoryChapter[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const ASSETS = {
  heroEmbrace: '/src/assets/images/hero_transpuan_lavender_nails_bangles_1796162878148.jpg',
  mosaicHands: '/src/assets/images/mosaic_hands_1796015781183.jpg',
  storySky: '/src/assets/images/story_sky_transpuan_1796080856033.jpg',
  storyFlowers: '/src/assets/images/story_flowers_transpuan_1796080858030.jpg',
  storyFriends: '/src/assets/images/story_friends_transpuan_1796080860115.jpg',
  storyPenerimaanCircle:
    '/src/assets/images/story_penerimaan_circle_1796142637763.jpg',
  storyPenerimaanSister:
    '/src/assets/images/story_penerimaan_sister_1796142640930.jpg',
  storyDiskriminasiAdvocacy:
    '/src/assets/images/story_diskriminasi_advocacy_1796142640795.jpg',
  storyDiskriminasiAtelier:
    '/src/assets/images/story_diskriminasi_atelier_1796142642292.jpg',
  storyKomunitasCoffee:
    '/src/assets/images/story_komunitas_coffee_1796142642554.jpg',
  storyKomunitasParalegal:
    '/src/assets/images/story_komunitas_paralegal_1796142645909.jpg',
  watercolorWash: '/src/assets/images/watercolor_wash_1796015783274.jpg',
} as const;

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Pendampingan hukum',
    description: 'Bantuan dan advokasi pada proses hukum.',
  },
  {
    number: '02',
    title: 'Konseling psikososial',
    description: 'Konseling psikologis yang rahasia dan aman.',
  },
  {
    number: '03',
    title: 'Perlindungan & rujukan',
    description: 'Pendampingan jika mengalami kekerasan atau ancaman.',
  },
  {
    number: '04',
    title: 'Edukasi hak & inklusi',
    description: 'Informasi hukum, hak asasi, dan penguatan komunitas.',
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'hak-regulasi',
    icon: 'law',
    title: 'Hak & regulasi',
    summary:
      'Hak Anda saat diperiksa polisi, saat ditahan, dan saat mengalami kekerasan.',
    actionType: 'modal',
    readingTime: '4 menit baca',
    sections: [
      {
        heading: 'Hak konstitusional atas perlindungan yang setara',
        body: 'Setiap orang berhak atas pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil serta perlakuan yang sama di hadapan hukum (UUD 1945 Pasal 28D ayat 1). Identitas gender tidak pernah menghapus hak dasar Anda sebagai warga negara.',
      },
      {
        heading: 'Saat berhadapan dengan pemeriksaan aparat',
        body: 'Anda berhak mengetahui alasan pemeriksaan, meminta kehadiran pendamping hukum sebelum memberikan keterangan resmi, serta menolak menandatangani berita acara yang tidak sesuai dengan fakta yang Anda sampaikan.',
        bullets: [
          'Tanyakan identitas petugas dan dasar surat tugas atau surat pemanggilan.',
          'Anda berhak menghubungi keluarga, pendamping hukum, atau organisasi bantuan hukum.',
          'Jika terjadi intimidasi atau kekerasan selama pemeriksaan, catat waktu, tempat, dan ciri petugas sesegera mungkin.',
        ],
      },
      {
        heading: 'Hak korban kekerasan',
        body: 'Anda berhak mendapatkan layanan medis, visum et repertum, pendampingan psikologis, serta perlindungan dari ancaman berulang tanpa dihakimi atas identitas atau penampilan Anda.',
      },
    ],
  },
  {
    id: 'panduan-resource',
    icon: 'book',
    title: 'Panduan & resource',
    summary: 'Langkah aman mendokumentasikan kejadian dan menyimpan bukti.',
    actionType: 'modal',
    readingTime: '5 menit baca',
    sections: [
      {
        heading: 'Mencatat kronologi dengan rapi',
        body: 'Segera setelah Anda berada di tempat yang aman, tuliskan urutan peristiwa secara singkat dan faktual. Catatan yang dibuat dekat dengan waktu kejadian sangat membantu proses hukum.',
        bullets: [
          'Tanggal, jam perkiraan, dan lokasi kejadian secara spesifik.',
          'Siapa saja yang terlibat dan apakah ada saksi di sekitar lokasi.',
          'Kalimat ancaman, tindakan fisik, atau kerugian materi yang dialami.',
        ],
      },
      {
        heading: 'Menyimpan bukti digital secara aman',
        body: 'Ambil tangkapan layar (screenshot) percakapan, profil pelaku, atau komentar beserta tanggal dan tautan URL-nya. Unggah salinan bukti ke email cadangan atau penyimpanan cloud yang kata sandinya hanya Anda ketahui.',
      },
      {
        heading: 'Keamanan perangkat dan privasi',
        body: 'Jika ponsel atau komputer dipakai bersama, aktifkan kunci layar, gunakan mode penyamaran (incognito) saat mencari bantuan, dan manfaatkan tombol Keluar cepat (Esc 2×) di situs ini kapan pun dibutuhkan.',
      },
    ],
  },
  {
    id: 'artikel-video',
    icon: 'play',
    title: 'Artikel & video',
    summary:
      'Video edukasi singkat tentang transpuan serta kumpulan artikel hak hukum, kesehatan mental, dan inklusi.',
    actionType: 'modal',
    readingTime: '2 video · 4 artikel',
    sections: [
      {
        heading: 'Memahami diskriminasi di tempat kerja dan hunian',
        body: 'Penolakan kerja, pemutusan sepihak, atau pengusiran dari tempat tinggal berdasarkan stigma bukan hal yang harus Anda tanggung sendiri. Paralegal komunitas dapat membantu mediasi, surat klarifikasi, hingga rujukan pengaduan.',
      },
      {
        heading: 'Menjaga kesehatan mental setelah pengalaman traumatis',
        body: 'Rasa waspada berlebihan, sulit tidur, atau kelelahan emosional adalah reaksi wajar tubuh setelah menghadapi ancaman atau kekerasan. Teknik pernapasan teratur, terhubung dengan teman terpercaya, dan konseling afirmatif membantu memulihkan rasa aman.',
        bullets: [
          'Berikan jeda dari berita atau media sosial yang memicu kecemasan.',
          'Kenali 1–2 orang terpercaya yang dapat dihubungi saat situasi terasa berat.',
          'Ajukan sesi konseling psikososial gratis jika beban terasa terlalu besar ditanggung sendiri.',
        ],
      },
    ],
  },
  {
    id: 'faq-ringkas',
    icon: 'bulb',
    title: 'FAQ',
    summary:
      'Jawaban untuk pertanyaan yang paling sering diajukan kepada tim kami.',
    actionType: 'faq',
    readingTime: 'Ringkas',
    sections: [],
  },
];

export const COMMUNITY_STORIES: CommunityStory[] = [
  {
    id: 'penerimaan-diri',
    category: 'Cerita nyata',
    title: 'Prosesku menuju penerimaan diri',
    excerpt:
      'Perjalanan panjang berdamai dengan diri sendiri, menemukan ruang dengar tanpa penghakiman, dan membuka jembatan hangat bersama keluarga.',
    readingTime: '6 menit baca',
    image: ASSETS.storySky,
    imageAlt:
      'Ilustrasi tinta dan cat air transpuan Indonesia tersenyum tenang menatap langit senja ungu dan mawar',
    imageCaption:
      'Ilustrasi 1 — Menatap langit senja dengan hati yang perlahan berdamai.',
    imagePosition: '50% 25%',
    kbClass: 'story-kb-1',
    authorNote: 'Nama disamarkan · Dibagikan atas izin penulis',
    paragraphs: [
      'Bertahun-tahun aku merasa harus mengecilkan diriku sendiri supaya lingkungan tetap nyaman. Setiap kali pulang ke rumah, ada ketakutan tersendiri bahwa menjadi jujur akan membuatku kehilangan orang-orang yang kusayangi.',
      'Titik baliknya datang ketika aku mengikuti kelompok dukungan sebaya. Untuk pertama kalinya, aku duduk di ruangan di mana aku tidak perlu menjelaskan atau membela keberadaanku. Aku hanya didengarkan dengan utuh.',
      'Pelan-pelan, dengan pendampingan konselor, aku belajar membangun batasan yang sehat sekaligus membuka percakapan dengan adikku. Tidak semua langsung berubah dalam semalam, tetapi hari ini aku bisa menatap langit sore tanpa rasa bersalah karena menjadi diriku sendiri.',
    ],
    chapters: [
      {
        subheading: 'Bagian 1 · Bertahun-tahun menyembunyikan suara hati',
        paragraphs: [
          'Bertahun-tahun aku merasa harus mengecilkan diriku sendiri supaya lingkungan di sekitarku tetap merasa nyaman. Dari cara berbicara, memilih pakaian sebelum keluar rumah, hingga menundukkan pandangan ketika melewati kerumunan—semuanya seperti naskah panjang yang melelahkan namun terus kuhafalkan demi rasa aman.',
          'Setiap kali pulang ke rumah orang tua di akhir pekan, ada ketakutan tersendiri yang diam-diam menempel di dadaku. Aku sangat menyayangi keluargaku, tetapi di saat yang sama aku takut kejujuran tentang siapa diriku akan membuat pintu rumah itu tertutup selamanya. Rasa bersalah itu perlahan menggerogoti tidur dan semangat kerjaku.',
          'Aku sempat mengira bahwa memilih antara dicintai keluarga atau jujur pada diri sendiri adalah nasib yang harus kuterima sendirian. Sampai suatu malam aku membaca catatan tentang kelompok dukungan sebaya yang dikelola secara aman dan rahasia.',
        ],
      },
      {
        subheading: 'Bagian 2 · Lingkaran teh hangat tanpa penghakiman',
        paragraphs: [
          'Pertemuan pertama kelompok dukungan sebaya itu berlangsung di sebuah ruangan mungil bermandikan cahaya sore, dengan teko teh hangat dan bantal-bantal lavender di lantai. Tanganku sempat gemetar saat duduk di kursi kayu, menyiapkan berbagai alasan apabila ada yang bertanya aneh.',
          'Ternyata tidak ada satu pun tatapan menghakimi di sana. Untuk pertama kalinya dalam hidupku, aku duduk di ruangan di mana aku tidak perlu menjelaskan, membuktikan, atau membela keberadaanku. Ketika aku mulai bercerita dan suaraku pecah, seorang kakak di seberangku hanya mengangguk pelan dan menunggu hingga aku selesai menarik napas.',
          'Dari lingkaran kecil itu dan sesi konseling psikososial bersama konselor yang afirmatif, aku belajar membedakan mana rasa takut yang berasal dari stigma luar dan mana kebutuhan batinku sendiri. Aku mulai menuliskan hal-hal kecil yang kusukai dari diriku setiap minggu.',
        ],
        illustration: {
          src: ASSETS.storyPenerimaanCircle,
          alt: 'Ilustrasi tinta dan cat air lingkaran dukungan sebaya empat transpuan Indonesia berbagi cerita hangat sambil minum teh',
          caption:
            'Ilustrasi 2 — Lingkaran kelompok dukungan sebaya: ruang pertama tempat aku didengarkan secara utuh.',
          position: '50% 45%',
        },
        pullQuote:
          'Untuk pertama kalinya aku duduk di ruangan di mana aku tidak perlu menjelaskan atau membela keberadaanku—aku hanya didengarkan dengan utuh.',
      },
      {
        subheading: 'Bagian 3 · Beranda senja dan jembatan pulang yang baru',
        paragraphs: [
          'Enam bulan setelah rutin mengikuti sesi pemulihan, aku merasa cukup tenang untuk membuka percakapan jujur dengan adik perempuanku. Kami duduk berdua di beranda rumah saat langit berubah ungu lembut, ditemani dua cangkir teh panas dan kue kecil buatan ibu.',
          'Awalnya ia terdiam lama, lalu menggenggam tanganku erat sambil bertanya apakah selama ini aku sering merasa kesepian. Tangisku pecah—bukan lagi tangis ketakutan, melainkan tangis lega karena akhirnya ada satu anggota keluarga yang mau berjalan di sampingku.',
          'Tidak semua hal di rumah langsung berubah dalam semalam, dan aku pun belajar membangun batasan yang sehat tanpa memaksa siapa pun. Namun hari ini, setiap kali aku berdiri di teras dan menatap langit senja, aku tidak lagi merasa bersalah hanya karena memilih hidup jujur sebagai diriku sendiri.',
        ],
        illustration: {
          src: ASSETS.storyPenerimaanSister,
          alt: 'Ilustrasi tinta dan cat air transpuan Indonesia dan adik perempuannya duduk berpegangan tangan di beranda rumah saat senja ungu',
          caption:
            'Ilustrasi 3 — Percakapan hangat bersama adik di beranda senja yang membuka langkah awal penerimaan.',
          position: '50% 35%',
        },
      },
    ],
  },
  {
    id: 'bertahan-diskriminasi',
    category: 'Pengalaman',
    title: 'Bertahan di tengah diskriminasi',
    excerpt:
      'Saat lamaran kerja dibatalkan sepihak karena identitas, bagaimana dokumentasi hak hukum dan koperasi komunitas membantu bangkit kembali.',
    readingTime: '7 menit baca',
    image: ASSETS.storyFlowers,
    imageAlt:
      'Ilustrasi tinta dan cat air tangan transpuan bergelang emas memegang bunga aster putih dan lavender di bawah langit ungu',
    imageCaption:
      'Ilustrasi 1 — Bunga aster dan lavender sebagai pengingat bahwa keteguhan tumbuh bahkan setelah hari yang berat.',
    imagePosition: '50% 50%',
    kbClass: 'story-kb-2',
    authorNote: 'Nama disamarkan · Dibagikan atas izin penulis',
    paragraphs: [
      'Saat lamaranku di sebuah usaha ritel dibatalkan mendadak tepat setelah wawancara tatap muka, aku sempat merasa sangat kecil dan ragu pada kemampuanku sendiri. Padahal seluruh tes keterampilan sudah kulalui dengan baik.',
      'Seorang teman menyarankanku berkonsultasi dengan tim advokasi. Di sana aku belajar membedakan mana hal yang bisa kudokumentasikan, bagaimana menyusun ulang strategi melamar di ruang kerja yang lebih inklusif, serta hak-hak pekerja yang sering tidak kita ketahui.',
      'Kini aku bekerja mandiri bersama koperasi kreatif komunitas. Pengalaman itu memang menyakitkan, tetapi dukungan yang tepat membuatku sadar bahwa martabatku tidak ditentukan oleh prasangka orang lain.',
    ],
    chapters: [
      {
        subheading: 'Bagian 1 · Pintu yang tiba-tiba tertutup setelah wawancara',
        paragraphs: [
          'Aku sudah mempersiapkan lamaran kerja itu berminggu-minggu. Nilai tes administrasi dan keterampilan layanan pelangganku termasuk yang tertinggi, bahkan bagian rekrutmen sempat mengabari lewat pesan bahwa aku tinggal menjalani tahap perkenalan singkat secara tatap muka.',
          'Namun suasana berubah drastis begitu aku memasuki ruang wawancara. Pertanyaan tidak lagi menyentuh pengalaman kerjaku, melainkan berputar pada penampilan dan dokumen identitas lamaku. Sore harinya, pesan singkat masuk: posisi dinyatakan batal tanpa penjelasan yang masuk akal.',
          'Sepanjang perjalanan pulang di kereta, aku menggenggam map lamaran dengan dada sesak. Rasa malu yang sebenarnya bukan milikku sempat membuatku ingin menyerah dan mempertanyakan apakah keahlianku memang tidak cukup berharga.',
        ],
      },
      {
        subheading: 'Bagian 2 · Mengenal hak dan merapikan bukti bersama pendamping',
        paragraphs: [
          'Seorang sahabat menolak membiarkanku tenggelam sendirian. Keesokan harinya ia menemaniku menemui pendamping hukum dari jaringan advokasi. Di meja kayu sederhana dengan segelas bunga aster putih dan lavender, aku menceritakan semuanya tanpa merasa dihakimi.',
          'Pendamping hukum itu menjelaskan dengan sabar hak konstitusional atas pekerjaan yang layak tanpa diskriminasi, sekaligus mengajakku menyimpan seluruh bukti percakapan dan jadwal wawancara secara rapi. Kami menyusun kronologi tertulis dan mengirim surat klarifikasi resmi agar praktik serupa tidak terus berulang dalam diam.',
          'Meski aku akhirnya memilih tidak memaksakan diri bekerja di lingkungan yang tidak aman bagi mentalku, proses advokasi itu mengembalikan sesuatu yang jauh lebih besar: rasa percaya diri bahwa aku punya hak yang sah dan suara yang layak didengar.',
        ],
        illustration: {
          src: ASSETS.storyDiskriminasiAdvocacy,
          alt: 'Ilustrasi tinta dan cat air transpuan Indonesia berdiskusi tenang bersama pendamping hukum di meja kayu dengan buku catatan dan bunga lavender',
          caption:
            'Ilustrasi 2 — Sesi konsultasi hukum yang membantu merapikan bukti, kronologi, dan langkah advokasi.',
          position: '50% 30%',
        },
        pullQuote:
          'Martabat dan kemampuanku tidak pernah ditentukan oleh prasangka orang lain—aku punya hak yang sah dan layak diperjuangkan.',
      },
      {
        subheading: 'Bagian 3 · Menjahit kemandirian di ruang kerja yang menghargai',
        paragraphs: [
          'Melalui jejaring yang sama, aku berkenalan dengan koperasi kreatif komunitas yang bergerak di bidang jahit, sulam kontemporer, dan desain kain. Di ruang studio bercahaya pagi yang menghadap pot-pot lavender di jendela, kemampuanku benar-benar dihargai lewat karya.',
          'Awalnya aku bergabung sebagai perajin paruh waktu sambil belajar manajemen pesanan daring. Kini aku dipercaya memimpin produksi koleksi musiman sekaligus ikut melatih kawan-kawan baru yang sebelumnya juga mengalami penolakan kerja karena stigma.',
          'Luka diskriminasi itu memang pernah menyakitkan, tetapi dukungan hukum dan solidaritas ekonomi membuktikan bahwa saat satu pintu ditutup oleh prasangka, kita bisa membangun ruang kerja sendiri yang bermartabat dan saling menguatkan.',
        ],
        illustration: {
          src: ASSETS.storyDiskriminasiAtelier,
          alt: 'Ilustrasi tinta dan cat air perajin transpuan Indonesia tersenyum bangga di studio koperasi kreatif penuh kain bunga dan tanaman lavender',
          caption:
            'Ilustrasi 3 — Studio koperasi kreatif tempat keahlian dihargai dan kemandirian ekonomi bertumbuh.',
          position: '50% 30%',
        },
      },
    ],
  },
  {
    id: 'ruang-aman-komunitas',
    category: 'Komunitas',
    title: 'Teman, dukungan, dan ruang aman',
    excerpt:
      'Berawal dari obrolan empat sahabat di warung kopi senja, tumbuh menjadi jaringan solidaritas paralegal dan rumah pulang bagi banyak teman.',
    readingTime: '6 menit baca',
    image: ASSETS.storyFriends,
    imageAlt:
      'Ilustrasi tinta dan cat air empat sahabat transpuan Indonesia saling merangkul menatap langit senja bersama',
    imageCaption:
      'Ilustrasi 1 — Empat sahabat saling merangkul di bawah langit senja, awal lahirnya jaringan saling jaga.',
    imagePosition: '50% 22%',
    kbClass: 'story-kb-3',
    authorNote: 'Kolektif sahabat · Dibagikan atas izin peserta',
    paragraphs: [
      'Awalnya kami hanya empat orang yang sering bertemu di warung kopi kecil setiap akhir pekan untuk saling mengecek kabar. Ketika salah satu dari kami mengalami pengusiran mendadak dari kos, kami belajar betapa pentingnya jaringan solidaritas.',
      'Melalui pelatihan paralegal dan penyuluhan hak, kami kini tahu ke mana harus merujuk teman yang membutuhkan bantuan hukum atau tempat singgah sementara. Kami juga rutin mengadakan sesi berbagi agar tak seorang pun merasa sendirian.',
      'Ruang aman bukan selalu bangunan besar. Terkadang ia dimulai dari empat pasang bahu yang bersedia saling merangkul dan berkata: kamu berhak aman, dan kami ada di sini.',
    ],
    chapters: [
      {
        subheading: 'Bagian 1 · Meja kayu Warung Kopi Senja setiap akhir pekan',
        paragraphs: [
          'Awalnya tidak ada rencana besar apa pun. Kami hanya empat orang sahabat yang berjanji bertemu setiap Sabtu sore di sebuah warung kopi sederhana di sudut jalan, di bawah deretan lampu gantung kuning hangat yang menyala menjelang magrib.',
          'Di atas meja kayu penuh gelas es kopi dan buku catatan, kami terbiasa melakukan ritual kecil yang kami sebut “cek kabar hati”: memastikan semua punya tempat tidur yang aman minggu itu, cukup makan, dan punya seseorang yang siap mengangkat telepon jika terjadi hal darurat.',
          'Bagi banyak orang, berkumpul di warung kopi mungkin terdengar sepele. Namun bagi kami, tawa lepas tanpa harus waswas melirik sekitar adalah kemewahan yang menjaga kewarasan kami sepanjang pekan.',
        ],
        illustration: {
          src: ASSETS.storyKomunitasCoffee,
          alt: 'Ilustrasi tinta dan cat air empat sahabat transpuan Indonesia tertawa hangat di meja kayu warung kopi senja di bawah lampu gantung',
          caption:
            'Ilustrasi 2 — Obrolan akhir pekan di warung kopi yang menjadi cikal bakal solidaritas komunitas.',
          position: '50% 35%',
        },
      },
      {
        subheading: 'Bagian 2 · Malam pengusiran mendadak yang mengubah segalanya',
        paragraphs: [
          'Suatu malam hujan deras, salah satu dari kami mengetuk pintu kos temannya sambil membawa dua tas besar. Ia baru saja diusir sepihak oleh pengelola hunian tanpa pemberitahuan sebelumnya, hanya karena gosip warga sekitar.',
          'Malam itu kami sadar bahwa rasa peduli saja belum cukup—kami perlu pengetahuan hukum dan jalur rujukan yang nyata. Kami menghubungi tim advokasi untuk meminta arahan mengenai hak penyewa, cara berkomunikasi aman saat mengambil sisa barang, serta akses rujukan rumah singgah sementara.',
          'Pengalaman itu membuat kami sepakat mendaftar bersama ke kelas penyuluhan hak dan pelatihan paralegal komunitas agar lain kali ada kawan yang terancam, kami tidak lagi panik tanpa arah.',
        ],
        pullQuote:
          'Ruang aman bukan selalu bangunan besar—ia dimulai dari bahu-bahu yang bersedia merangkul dan berkata: kamu berhak aman, dan kami ada di sini.',
      },
      {
        subheading: 'Bagian 3 · Menjadi paralegal komunitas dan rumah pulang bersama',
        paragraphs: [
          'Dalam pelatihan paralegal itu, kami belajar langsung cara mencatat kronologi kejadian yang kuat, hak warga saat berhadapan dengan pemeriksaan aparat, hingga cara mendampingi teman yang mengalami kekerasan agar tidak mengalami trauma ulang.',
          'Kini lingkaran empat orang kami telah bertumbuh menjadi lebih dari dua puluh kawan lintas usia dan latar belakang. Setiap bulan kami mengadakan kelas berbagi hak hukum, patungan dana darurat kecil, serta jadwal piket pendampingan ke klinik dan lembaga bantuan hukum.',
          'Setiap kali melihat kawan baru yang datang dengan bahu tegang lalu pulang dengan senyum lega, kami kembali teringat alasan kami bertahan: keadilan terasa jauh lebih dekat ketika kita saling menjaga.',
        ],
        illustration: {
          src: ASSETS.storyKomunitasParalegal,
          alt: 'Ilustrasi tinta dan cat air pelatihan paralegal komunitas transpuan Indonesia mencatat buku panduan hak bersama di bawah awan lavender dan kupu-kupu',
          caption:
            'Ilustrasi 3 — Pelatihan paralegal komunitas: belajar hukum bersama agar tak seorang pun menghadapi krisis sendirian.',
          position: '50% 45%',
        },
      },
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Apakah identitas saya dirahasiakan?',
    answer:
      'Ya. Anda boleh memakai nama samaran. Data hanya dibaca tim pendamping dan tidak dibagikan tanpa persetujuan Anda.',
  },
  {
    question: 'Apakah layanan ini berbayar?',
    answer:
      'Pendampingan awal dan konsultasi tidak dipungut biaya. Jika perkara membutuhkan biaya lain, kami jelaskan dulu dan bantu mencari dukungan.',
  },
  {
    question: 'Apa yang harus disiapkan sebelum melapor?',
    answer:
      'Catat tanggal, tempat, dan kronologi singkat. Simpan foto, tangkapan layar, atau pesan sebagai bukti di tempat yang aman, misalnya email cadangan.',
  },
  {
    question: 'Bagaimana jika saya dalam bahaya sekarang?',
    answer:
      'Pergi ke tempat yang aman lebih dulu, lalu hubungi 112 atau hotline darurat kami. Centang pilihan "dalam bahaya" pada formulir agar diprioritaskan.',
  },
  {
    question: 'Bagaimana mengakses situs ini dengan aman?',
    answer:
      'Gunakan mode penyamaran, hapus riwayat jika perangkat dipakai bersama, dan tekan Esc dua kali atau tombol Keluar cepat untuk segera menutup halaman.',
  },
];
