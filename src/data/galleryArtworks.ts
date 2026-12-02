import { ASSETS } from './advocacyContent';
import type { BidRecord, GalleryCategory } from '../utils/galleryAuction';

export interface ArtworkPoem {
  title: string;
  excerpt: string[];
  stanzas: string[][];
}

export interface GalleryArtwork {
  id: string;
  lotCode: string;
  category: GalleryCategory;
  categoryLabel: string;
  title: string;
  artist: string;
  artistOrigin: string;
  year: string;
  medium: string;
  dimensions: string;
  image: string;
  imageAlt: string;
  curatorialNote: string;
  openingBid: number;
  currentBid: number;
  minIncrement: number;
  initialBids: BidRecord[];
  poem?: ArtworkPoem;
}

export const MOSAIC_POEM_TILES = {
  senja: {
    artworkId: 'lot-05',
    image: '/src/assets/images/gallery_abstract_senja_1796146641474.jpg',
    imageAlt:
      'Lukisan abstrak cat air warna lavender, mawar senja, dan garis tinta emas karya perupa transpuan Yogyakarta',
    kicker: 'ABSTRAK & PUISI · LELANG',
    lines: [
      '“Di antara sapuan ungu dan senja,',
      'kami tumbuh tanpa meminta izin untuk ada.”',
    ],
    ctaLabel: 'Buka galeri puisi ↗',
  },
  akar: {
    artworkId: 'lot-06',
    image: '/src/assets/images/gallery_abstract_akar_1796146642013.jpg',
    imageAlt:
      'Lukisan abstrak cat air warna ungu plum pekat dan urat cahaya lila karya perupa transpuan Yogyakarta',
    kicker: 'ABSTRAK & PUISI · LELANG AMAL',
    lines: [
      '“Akar kami memeluk bumi dengan lembut,',
      'warna kami pulang ke rumah bernama Jogja.”',
    ],
    ctaLabel: 'Lihat karya & donasi ↗',
  },
} as const;

export const GALLERY_ARTWORKS: GalleryArtwork[] = [
  {
    id: 'lot-01',
    lotCode: 'Lot 01',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Pelukan yang Menjaga',
    artist: 'Sekar Ayuningtyas',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Cat air & tinta arsip di atas kertas katun 300 gsm',
    dimensions: '60 × 80 cm',
    image: ASSETS.mosaicHands,
    imageAlt:
      'Lukisan cat air tangan-tangan yang saling merangkul erat sebagai simbol solidaritas dan perlindungan',
    curatorialNote:
      'Diciptakan dari ingatan tentang malam-malam ketika komunitas saling menjaga tanpa banyak kata. Setiap genggaman tangan dilukis berlapis tipis untuk menggambarkan kekuatan yang tenang dan setia.',
    openingBid: 850000,
    currentBid: 1350000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-01-2',
        referenceCode: 'LTY-LOT01-1042',
        bidderName: 'Ayu P. (Sleman)',
        amount: 1350000,
        note: 'Lukisan yang sangat hangat. Semangat terus untuk Yayasan Transpuan Yogyakarta.',
        timestampLabel: 'Kemarin · 19:20',
      },
      {
        id: 'seed-01-1',
        referenceCode: 'LTY-LOT01-0918',
        bidderName: 'Donatur Anonim',
        amount: 1100000,
        note: 'Semoga membantu operasional rumah aman di Jogja.',
        timestampLabel: '2 hari lalu · 14:05',
      },
    ],
  },
  {
    id: 'lot-02',
    lotCode: 'Lot 02',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Senja di Pendopo Kotagede',
    artist: 'Rani Larasati',
    artistOrigin: 'Bantul, Yogyakarta',
    year: '2026',
    medium: 'Cat air & guas di atas kertas katun bertepi serat',
    dimensions: '50 × 70 cm',
    image: '/src/assets/images/gallery_painting_kotagede_1796146638238.jpg',
    imageAlt:
      'Lukisan cat air halaman pendopo kayu Kotagede saat senja ungu dengan lampu gantung hangat dan bunga kamboja',
    curatorialNote:
      'Terinspirasi dari halaman tempat berkumpul teman-teman transpuan lansia di selatan Yogyakarta. Lampu pendopo yang menyala di bawah langit lavender melambangkan ruang pulang yang selalu terbuka.',
    openingBid: 900000,
    currentBid: 1450000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-02-1',
        referenceCode: 'LTY-LOT02-1120',
        bidderName: 'Bima K. (Jakarta)',
        amount: 1450000,
        note: 'Rindu suasana Jogja sore hari. Salut untuk karyanya!',
        timestampLabel: 'Kemarin · 21:10',
      },
    ],
  },
  {
    id: 'lot-03',
    lotCode: 'Lot 03',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Merangkai Melati di Ruang Sendiri',
    artist: 'Bunda Kirana',
    artistOrigin: 'Sleman, Yogyakarta',
    year: '2025',
    medium: 'Akrilik & cat air di atas kanvas linen',
    dimensions: '70 × 90 cm',
    image: '/src/assets/images/gallery_painting_melati_1796146641240.jpg',
    imageAlt:
      'Lukisan potret perupa transpuan berkebaya batik ungu merangkai bunga melati putih di studio penuh cahaya pagi',
    curatorialNote:
      'Potret diri yang merayakan ketenangan dan martabat perempuan transpuan di usia matang. Bunga melati putih menjadi lambang ketulusan merawat diri dan seni meski dunia kerap berisik.',
    openingBid: 1200000,
    currentBid: 1850000,
    minIncrement: 100000,
    initialBids: [
      {
        id: 'seed-03-2',
        referenceCode: 'LTY-LOT03-1402',
        bidderName: 'Kolektif Ruang Baca Jogja',
        amount: 1850000,
        note: 'Karya yang luar biasa bermartabat. Semoga terkumpul dana maksimal untuk yayasan.',
        timestampLabel: 'Hari ini · 08:40',
      },
      {
        id: 'seed-03-1',
        referenceCode: 'LTY-LOT03-1284',
        bidderName: 'Citra M.',
        amount: 1550000,
        note: 'Jatuh cinta pada detail kebaya dan melatinya.',
        timestampLabel: 'Kemarin · 16:35',
      },
    ],
  },
  {
    id: 'lot-04',
    lotCode: 'Lot 04',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Beranda Lavender & Teh Hangat',
    artist: 'Dinda Prameswari',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Cat air & pastel lembut di atas kertas katun 300 gsm',
    dimensions: '55 × 75 cm',
    image: '/src/assets/images/gallery_painting_lavender_home_1796146640431.jpg',
    imageAlt:
      'Lukisan cat air teras rumah aman penuh pot lavender bermekaran, bangku kayu, cangkir teh, dan kupu-kupu di cahaya pagi',
    curatorialNote:
      'Menggambarkan pagi yang damai di beranda rumah singgah—tempat cerita-cerita berat diletakkan sejenak di samping dua cangkir teh hangat dan pot bunga lavender yang mekar perlahan.',
    openingBid: 800000,
    currentBid: 1150000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-04-1',
        referenceCode: 'LTY-LOT04-0891',
        bidderName: 'Lestari W.',
        amount: 1150000,
        note: 'Semoga beranda aman seperti ini selalu terjaga untuk saudara-saudara kita.',
        timestampLabel: '2 hari lalu · 10:15',
      },
    ],
  },
  {
    id: 'lot-05',
    lotCode: 'Lot 05',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Senja yang Tidak Pernah Padam',
    artist: 'Nadia Kusuma',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Abstrak cat air & tinta emas di atas kertas katun cold-press',
    dimensions: '45 × 60 cm (termasuk bingkai kayu ash)',
    image: '/src/assets/images/gallery_abstract_senja_1796146641474.jpg',
    imageAlt:
      'Karya seni abstrak cat air berlapis lavender, mawar senja, emas lembut, dan garis tinta halus berbingkai galeri',
    curatorialNote:
      'Sapuan pigmen basah-di-atas-basah yang dibiarkan mengalir tanpa paksaan, lalu disatukan oleh garis tinta emas tipis—simbol luka yang sembuh menjadi keindahan yang utuh.',
    openingBid: 650000,
    currentBid: 950000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-05-1',
        referenceCode: 'LTY-LOT05-1304',
        bidderName: 'Maya R. (Bandung)',
        amount: 950000,
        note: 'Puisinya menyentuh sekali, selaras dengan sapuan warnanya.',
        timestampLabel: 'Kemarin · 18:05',
      },
    ],
    poem: {
      title: 'Senja yang Tidak Pernah Padam',
      excerpt: [
        'Di antara sapuan ungu dan senja,',
        'kami tumbuh tanpa meminta izin untuk ada.',
      ],
      stanzas: [
        [
          'Di antara sapuan ungu dan merah jambu senja,',
          'kami belajar bahwa air tidak pernah melawan batu—',
          'ia meresap, mewarnai serat kertas yang paling sunyi,',
          'dan tumbuh tanpa meminta izin untuk ada.',
        ],
        [
          'Garis emas ini bukan sekadar hiasan di tepi warna;',
          'ia adalah peta langkah kami pulang dari hari-hari yang gaduh,',
          'tempat nama-nama yang dulu berbisik pelan',
          'kini berdiri hangat di bawah cahaya yang sama.',
        ],
        [
          'Jika kau menggantung senja ini di dinding rumahmu,',
          'ketahuilah sebagian cahayanya menyalakan pelita',
          'di ruang aman saudara-saudara kami di Yogyakarta.',
        ],
      ],
    },
  },
  {
    id: 'lot-06',
    lotCode: 'Lot 06',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Akar, Cahaya, dan Ruang Pulang',
    artist: 'Mawar Sari',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Abstrak cat air & tinta sumi di atas kertas katun rag',
    dimensions: '50 × 65 cm (termasuk bingkai kayu natural)',
    image: '/src/assets/images/gallery_abstract_akar_1796146642013.jpg',
    imageAlt:
      'Karya seni abstrak cat air ungu plum pekat, nila, dan guratan akar menuju cahaya lila lembut berbingkai galeri',
    curatorialNote:
      'Lapisan ungu plum dan nila tua menggambarkan kedalaman sejarah perjuangan komunitas, sementara cabang tinta sumi yang merambat menuju terang lila merayakan solidaritas yang tak pernah putus.',
    openingBid: 750000,
    currentBid: 1200000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-06-1',
        referenceCode: 'LTY-LOT06-1511',
        bidderName: 'Galuh S. (Yogyakarta)',
        amount: 1200000,
        note: 'Untuk rumah aman dan layanan lansia Yayasan Transpuan Yogyakarta.',
        timestampLabel: 'Hari ini · 07:50',
      },
    ],
    poem: {
      title: 'Akar, Cahaya, dan Ruang Pulang',
      excerpt: [
        'Akar kami memeluk bumi dengan lembut,',
        'warna kami pulang ke rumah bernama Jogja.',
      ],
      stanzas: [
        [
          'Mereka mengira malam terlalu pekat untuk benih yang rapuh,',
          'padahal di dalam ungu paling gelap sekali pun',
          'akar kami saling menggenggam di bawah tanah,',
          'memeluk bumi dengan lembut agar tak satu pun tumbang.',
        ],
        [
          'Setiap ranting tinta adalah tangan yang menopang tangan lain,',
          'mengalirkan hangat dari selatan hingga utara kota,',
          'menembus kabut prasangka menuju langit lila yang lapang.',
        ],
        [
          'Dari setiap lembar warna yang kau peluk hari ini,',
          'terbit satu hari lagi yang lebih tenang',
          'di rumah bernama Jogja.',
        ],
      ],
    },
  },
  {
    id: 'lot-07',
    lotCode: 'Lot 07',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Riak Bulan di Sungai Code',
    artist: 'Laras Wijayanti',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Abstrak cat air basah-di-atas-basah di atas kertas rag 320 gsm',
    dimensions: '45 × 60 cm (termasuk bingkai kayu oak)',
    image: '/src/assets/images/gallery_abstract_code_1796146642610.jpg',
    imageAlt:
      'Karya seni abstrak cat air nuansa toska kabut, ungu lila, dan kilau bulan malam di aliran sungai',
    curatorialNote:
      'Dilukis setelah sesi kelompok dukungan sebaya di tepi Kali Code. Paduan toska lembut dan kilau ungu bulan menjadi pengingat bahwa ketenangan selalu dapat ditemukan kembali.',
    openingBid: 600000,
    currentBid: 850000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-07-1',
        referenceCode: 'LTY-LOT07-0993',
        bidderName: 'Donatur Anonim',
        amount: 850000,
        note: 'Menenangkan sekali melihat aliran warnanya.',
        timestampLabel: '2 hari lalu · 20:45',
      },
    ],
    poem: {
      title: 'Riak Bulan di Sungai Code',
      excerpt: [
        'Bulan tak pernah memilih sungai mana yang pantas berkilau,',
        'ia memeluk semua riak dengan cahaya yang sama.',
      ],
      stanzas: [
        [
          'Di tepi sungai yang tak pernah benar-benar tidur,',
          'kami menaruh lelah pada riak air berwarna toska,',
          'mendengar angin malam menghapus suara-suara yang menyakiti.',
        ],
        [
          'Bulan tak pernah memilih sungai mana yang pantas berkilau;',
          'ia turun sebagai garis perak dan lila di permukaan gelap,',
          'mengingatkan bahwa martabat kami utuh sejak mula.',
        ],
        [
          'Teruslah mengalir, jernih dan berani—',
          'karena setiap tetes kepedulian menguatkan langkah kita bersama.',
        ],
      ],
    },
  },
  {
    id: 'lot-08',
    lotCode: 'Lot 08',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Gema Warna Tanpa Takut',
    artist: 'Kolektif Perupa Transpuan Jogja',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Sapuan cat air kolaboratif di atas kertas arsip katun',
    dimensions: '40 × 55 cm',
    image: ASSETS.watercolorWash,
    imageAlt:
      'Karya abstrak sapuan cat air kolaboratif nuansa ungu lavender dan mawar lembut karya kolektif perupa transpuan Yogyakarta',
    curatorialNote:
      'Karya kolektif yang dilukis bersama oleh enam anggota komunitas dalam lokakarya pemulihan seni. Setiap sapuan melambangkan satu suara yang berani hadir apa adanya.',
    openingBid: 500000,
    currentBid: 750000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-08-1',
        referenceCode: 'LTY-LOT08-1177',
        bidderName: 'Riko D. (Surabaya)',
        amount: 750000,
        note: 'Dukungan penuh untuk karya kolaboratif teman-teman Jogja.',
        timestampLabel: '3 hari lalu · 11:30',
      },
    ],
    poem: {
      title: 'Gema Warna Tanpa Takut',
      excerpt: [
        'Enam kuas, satu kanvas, seribu harap yang tak padam—',
        'kami melukis dunia yang lebih ramah bagi semua.',
      ],
      stanzas: [
        [
          'Ketika satu warna terasa terlalu sunyi di atas kertas,',
          'lima tangan lain datang menyapukan lavender dan mawar,',
          'hingga batas antara takut dan berani perlahan meluruh.',
        ],
        [
          'Enam kuas, satu kanvas, seribu harap yang tak padam—',
          'tak ada goresan yang salah dalam ruang yang saling menjaga,',
          'hanya ritme baru dari jiwa-jiwa yang memilih pulih.',
        ],
        [
          'Seluruh hasil lelang karya ini pulang sepenuhnya',
          'untuk merawat hidup, kesehatan, dan kemandirian',
          'di Yayasan Transpuan Yogyakarta.',
        ],
      ],
    },
  },
];
