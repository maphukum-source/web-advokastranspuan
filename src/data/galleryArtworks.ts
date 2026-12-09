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
    id: 'lot-09',
    lotCode: 'Lot 01',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Cahaya Menuju Ruang Aman',
    artist: 'Saraswati Kusuma',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Cat air & guas lembut di atas kertas katun cold-press 300 gsm',
    dimensions: '60 × 80 cm',
    image: '/src/assets/images/jelita_cahaya_ruang_aman_1796834523399.jpg',
    imageAlt:
      'Lukisan cat air jalan setapak taman diterangi lentera hangat melewati gerbang bunga melati dan rumpun lavender menuju ruang aman saat senja',
    curatorialNote:
      'Dilukis sebagai doa visual bagi setiap teman yang sedang mencari tempat pulang tanpa rasa takut. Lentera-lentera kecil di sepanjang gerbang melati dan lavender melambangkan pendampingan komunitas yang setia menerangi langkah menuju ruang aman.',
    openingBid: 1000000,
    currentBid: 1650000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-09-2',
        referenceCode: 'LTY-LOT01-1620',
        bidderName: 'Nirmala K. (Yogyakarta)',
        amount: 1650000,
        note: 'Cahayanya terasa begitu teduh dan menguatkan. Semoga rumah aman terus terjaga.',
        timestampLabel: 'Hari ini · 09:15',
      },
      {
        id: 'seed-09-1',
        referenceCode: 'LTY-LOT01-1488',
        bidderName: 'Donatur Anonim',
        amount: 1350000,
        note: 'Untuk lentera harapan teman-teman J.E.L.I.T.A.',
        timestampLabel: 'Kemarin · 20:05',
      },
    ],
  },
  {
    id: 'lot-10',
    lotCode: 'Lot 02',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Bebas Berekspresi Menjadi Diri Sendiri',
    artist: 'Kinasih Putri',
    artistOrigin: 'Sleman, Yogyakarta',
    year: '2026',
    medium: 'Cat air ekspresif & tinta halus di atas kertas arsip katun',
    dimensions: '65 × 85 cm',
    image: '/src/assets/images/jelita_bebas_berekspresi_1796834523664.jpg',
    imageAlt:
      'Lukisan cat air transpuan Indonesia menari gembira dengan kedua tangan terbentang dikelilingi pita sutra lavender, mawar, biru langit, dan bunga anggrek',
    curatorialNote:
      'Merayakan kebebasan tubuh dan jiwa ketika seseorang tak lagi harus bersembunyi dari tatapan dunia. Pita sutra ungu, mawar, dan biru langit yang menari bersama bunga anggrek bulan menggambarkan kegembiraan hidup yang autentik dan bermartabat.',
    openingBid: 1100000,
    currentBid: 1750000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-10-2',
        referenceCode: 'LTY-LOT02-1710',
        bidderName: 'Tania R. (Jakarta)',
        amount: 1750000,
        note: 'Energi kebebasan dan kebahagiaannya menular sekali!',
        timestampLabel: 'Hari ini · 10:05',
      },
      {
        id: 'seed-10-1',
        referenceCode: 'LTY-LOT02-1530',
        bidderName: 'Rendra S.',
        amount: 1450000,
        note: 'Semoga ruang ekspresi aman semakin luas di Indonesia.',
        timestampLabel: 'Kemarin · 17:40',
      },
    ],
  },
  {
    id: 'lot-11',
    lotCode: 'Lot 03',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Aku Adalah Diriku',
    artist: 'Ayu Chandrika',
    artistOrigin: 'Bantul, Yogyakarta',
    year: '2026',
    medium: 'Cat air & tinta detail di atas kertas katun 300 gsm',
    dimensions: '55 × 75 cm',
    image: '/src/assets/images/jelita_aku_adalah_diriku_1796834523981.jpg',
    imageAlt:
      'Lukisan potret cat air transpuan Indonesia berkebaya lavender menatap pantulan dirinya dengan tenang dan bangga di cermin kayu ukir berhias melati dan lavender',
    curatorialNote:
      'Sebuah pernyataan tenang tentang penerimaan diri yang utuh. Di hadapan cermin kayu ukir berbingkai melati dan lavender, sang tokoh tidak lagi mencari pengesahan dari prasangka luar—ia menatap dirinya sendiri dengan kasih, keteduhan, dan kebanggaan.',
    openingBid: 1150000,
    currentBid: 1900000,
    minIncrement: 100000,
    initialBids: [
      {
        id: 'seed-11-2',
        referenceCode: 'LTY-LOT03-1890',
        bidderName: 'Galeri Sahabat Nusantara',
        amount: 1900000,
        note: 'Potret martabat yang sangat menggetarkan hati.',
        timestampLabel: 'Hari ini · 11:20',
      },
      {
        id: 'seed-11-1',
        referenceCode: 'LTY-LOT03-1645',
        bidderName: 'Dian L. (Semarang)',
        amount: 1600000,
        note: 'Indah sekali detail kebaya lavender dan cerminnya.',
        timestampLabel: 'Kemarin · 19:50',
      },
    ],
  },
  {
    id: 'lot-12',
    lotCode: 'Lot 04',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Langkah Bermartabat di Bawah Hujan Lavender',
    artist: 'Wulan Puspita',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Cat air & tinta arsip di atas kertas katun bertepi serat',
    dimensions: '60 × 80 cm',
    image: '/src/assets/images/jelita_hujan_lavender_1796834524711.jpg',
    imageAlt:
      'Lukisan cat air dua sahabat transpuan berkebaya berjalan bergandengan tangan di bawah payung bening menembus hujan senja ungu di jalanan Yogyakarta',
    curatorialNote:
      'Mengabadikan kehangatan persahabatan di sudut jalan heritage Yogyakarta saat hujan senja turun. Meski hujan dan stigma kadang datang tanpa diundang, melangkah bergandengan tangan di bawah payung yang sama membuat perjalanan selalu terasa hangat.',
    openingBid: 950000,
    currentBid: 1500000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-12-1',
        referenceCode: 'LTY-LOT04-1505',
        bidderName: 'Hendra P. (Bandung)',
        amount: 1500000,
        note: 'Nuansa Jogja dan pantulan hujan ungunya memukau sekali.',
        timestampLabel: 'Hari ini · 08:15',
      },
    ],
  },
  {
    id: 'lot-13',
    lotCode: 'Lot 05',
    category: 'lukisan',
    categoryLabel: 'Lukisan',
    title: 'Merajut Harapan di Rumah Pulang',
    artist: 'Kolektif Tenun & Kuas J.E.L.I.T.A',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Cat air & pena tinta di atas kertas katun 300 gsm',
    dimensions: '55 × 75 cm',
    image: '/src/assets/images/jelita_merajut_harapan_1796834526582.jpg',
    imageAlt:
      'Lukisan cat air tangan-tangan komunitas menenun benang ungu, lavender, mawar, dan emas di alat tenun kayu di beranda pendopo yang bermandikan cahaya pagi',
    curatorialNote:
      'Terinspirasi dari koperasi kemandirian dan rumah singgah komunitas di Yogyakarta. Setiap helai benang ungu, mawar, dan emas yang ditenun bersama menjadi metafora bagaimana solidaritas merajut kembali harapan hidup yang sempat terkoyak.',
    openingBid: 900000,
    currentBid: 1400000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-13-1',
        referenceCode: 'LTY-LOT05-1412',
        bidderName: 'Sinta M. (Surabaya)',
        amount: 1400000,
        note: 'Dukungan penuh untuk kemandirian ekonomi teman-teman transpuan.',
        timestampLabel: 'Kemarin · 22:10',
      },
    ],
  },
  {
    id: 'lot-01',
    lotCode: 'Lot 06',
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
        referenceCode: 'LTY-LOT06-1042',
        bidderName: 'Ayu P. (Sleman)',
        amount: 1350000,
        note: 'Lukisan yang sangat hangat. Semangat terus untuk Yayasan Transpuan Yogyakarta.',
        timestampLabel: 'Kemarin · 19:20',
      },
      {
        id: 'seed-01-1',
        referenceCode: 'LTY-LOT06-0918',
        bidderName: 'Donatur Anonim',
        amount: 1100000,
        note: 'Semoga membantu operasional rumah aman di Jogja.',
        timestampLabel: '2 hari lalu · 14:05',
      },
    ],
  },
  {
    id: 'lot-02',
    lotCode: 'Lot 07',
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
        referenceCode: 'LTY-LOT07-1120',
        bidderName: 'Bima K. (Jakarta)',
        amount: 1450000,
        note: 'Rindu suasana Jogja sore hari. Salut untuk karyanya!',
        timestampLabel: 'Kemarin · 21:10',
      },
    ],
  },
  {
    id: 'lot-03',
    lotCode: 'Lot 08',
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
        referenceCode: 'LTY-LOT08-1402',
        bidderName: 'Kolektif Ruang Baca Jogja',
        amount: 1850000,
        note: 'Karya yang luar biasa bermartabat. Semoga terkumpul dana maksimal untuk yayasan.',
        timestampLabel: 'Hari ini · 08:40',
      },
      {
        id: 'seed-03-1',
        referenceCode: 'LTY-LOT08-1284',
        bidderName: 'Citra M.',
        amount: 1550000,
        note: 'Jatuh cinta pada detail kebaya dan melatinya.',
        timestampLabel: 'Kemarin · 16:35',
      },
    ],
  },
  {
    id: 'lot-04',
    lotCode: 'Lot 09',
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
        referenceCode: 'LTY-LOT09-0891',
        bidderName: 'Lestari W.',
        amount: 1150000,
        note: 'Semoga beranda aman seperti ini selalu terjaga untuk saudara-saudara kita.',
        timestampLabel: '2 hari lalu · 10:15',
      },
    ],
  },
  {
    id: 'lot-14',
    lotCode: 'Lot 10',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Jembatan Cahaya di Atas Kabut',
    artist: 'Seruni Damayanti',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Abstrak cat air & tinta daun emas di atas kertas katun 300 gsm',
    dimensions: '50 × 65 cm (termasuk bingkai kayu ash)',
    image: '/src/assets/images/abstract_jembatan_cahaya_1796834548180.jpg',
    imageAlt:
      'Lukisan abstrak cat air warna lavender, ametis, dan mawar dengan lengkungan tinta emas berkilau seperti jembatan cahaya di atas kabut',
    curatorialNote:
      'Lengkungan tinta emas yang melintas di atas kabut ungu-mawar melambangkan jembatan solidaritas—penghubung antara rasa sunyi dan pelukan ruang aman yang saling menopang.',
    openingBid: 700000,
    currentBid: 1100000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-14-1',
        referenceCode: 'LTY-LOT10-1614',
        bidderName: 'Alya N. (Jakarta)',
        amount: 1100000,
        note: 'Goresan emas dan puisinya sangat puitis dan menenangkan.',
        timestampLabel: 'Hari ini · 09:40',
      },
    ],
    poem: {
      title: 'Jembatan Cahaya di Atas Kabut',
      excerpt: [
        'Di atas kabut yang sempat membuat kami gamang,',
        'tangan-tangan lembut menautkan jembatan cahaya.',
      ],
      stanzas: [
        [
          'Ada masa ketika pagi datang bersama kabut yang pekat,',
          'ketika jalan di depan terasa sempit oleh bisik dan prasangka,',
          'dan kami bertanya dalam diam: adakah seberang yang ramah?',
        ],
        [
          'Lalu satu demi satu lentera menyala di tepi ungu,',
          'tangan-tangan lembut menautkan lengkung emas di udara,',
          'bukan jembatan dari batu yang dingin dan keras,',
          'melainkan jembatan cahaya yang dibangun dari keberanian mendengar.',
        ],
        [
          'Melangkahlah pelan tanpa perlu menunduk lagi,',
          'sebab di seberang sana ada rumah yang memanggil namamu dengan hormat.',
        ],
      ],
    },
  },
  {
    id: 'lot-15',
    lotCode: 'Lot 11',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Nyanyian Kelopak yang Tak Pernah Layu',
    artist: 'Melati Kartika',
    artistOrigin: 'Sleman, Yogyakarta',
    year: '2026',
    medium: 'Abstrak floral cat air & pena tinta ungu di atas kertas katun rag',
    dimensions: '45 × 60 cm (termasuk bingkai kayu natural)',
    image: '/src/assets/images/abstract_nyanyian_bunga_1796834549507.jpg',
    imageAlt:
      'Karya abstrak cat air kelopak anggrek dan mawar bernuansa ungu tua, lila, dan merah jambu lembut yang luruh alami di atas kertas katun',
    curatorialNote:
      'Terlahir dari perenungan tentang ketangguhan yang tetap lembut. Kelopak-kelopak yang meluruh dalam air menunjukkan bahwa meski diterpa hujan dan badai, keindahan jiwa yang jujur tak pernah benar-benar layu.',
    openingBid: 750000,
    currentBid: 1250000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-15-1',
        referenceCode: 'LTY-LOT11-1725',
        bidderName: 'Clara T. (Bali)',
        amount: 1250000,
        note: 'Perpaduan warna anggrek dan mawar yang luar biasa hidup.',
        timestampLabel: 'Hari ini · 10:30',
      },
    ],
    poem: {
      title: 'Nyanyian Kelopak yang Tak Pernah Layu',
      excerpt: [
        'Biarlah angin menguji seberapa lembut kelopak kami,',
        'akar kami tahu cara bernyanyi setiap kali fajar kembali.',
      ],
      stanzas: [
        [
          'Mereka mengira lembut berarti mudah patah,',
          'mengira warna mawar dan lila hanya hiasan semusim,',
          'padahal di balik kelopak paling tipis sekalipun',
          'tersimpan keberanian untuk terus mekar setelah hujan deras.',
        ],
        [
          'Biarlah angin menguji seberapa lembut kelopak kami—',
          'kami tetap merawat wangi, tetap menyapa hari dengan tenang,',
          'sebab akar kami tahu cara bernyanyi setiap kali fajar kembali.',
        ],
        [
          'Untuk setiap perempuan transpuan yang tetap berdiri dengan anggun:',
          'keberadaanmu adalah puisi yang tidak akan pernah layu.',
        ],
      ],
    },
  },
  {
    id: 'lot-16',
    lotCode: 'Lot 12',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Pelita Kecil di Tengah Sunyi',
    artist: 'Nirmala Sastro',
    artistOrigin: 'Yogyakarta',
    year: '2026',
    medium: 'Abstrak cat air basah-di-atas-basah & guas putih di kertas 320 gsm',
    dimensions: '50 × 65 cm (termasuk bingkai kayu gelap)',
    image: '/src/assets/images/abstract_pelita_malam_1796834550286.jpg',
    imageAlt:
      'Lukisan abstrak cat air langit malam ungu indigo pekat yang memancarkan cahaya hangat emas dan lavender dari tengah dengan bintik cahaya bintang',
    curatorialNote:
      'Menggambarkan malam-malam panjang ketika seorang penyintas merasa sendirian, namun menemukan percik cahaya kecil dari satu panggilan hotline atau pelukan sahabat yang mengubah gelap menjadi hangat.',
    openingBid: 700000,
    currentBid: 1050000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-16-1',
        referenceCode: 'LTY-LOT12-1544',
        bidderName: 'Donatur Anonim',
        amount: 1050000,
        note: 'Semoga selalu ada pelita kecil untuk siapa pun yang sedang merasa sunyi.',
        timestampLabel: 'Kemarin · 21:55',
      },
    ],
    poem: {
      title: 'Pelita Kecil di Tengah Sunyi',
      excerpt: [
        'Sebanyak apa pun gelap mencoba mengepung malam,',
        'satu pelita kecil cukup untuk membuat kita pulang.',
      ],
      stanzas: [
        [
          'Di jam-jam ketika kota terlelap dan layar ponsel terasa dingin,',
          'sering kali luka lama datang mengetuk tanpa permisi,',
          'membuat dada terasa sempit di bawah langit ungu tua.',
        ],
        [
          'Namun lihatlah ke tengah pekat itu dengan saksama:',
          'ada hangat keemasan yang tidak pernah benar-benar padam,',
          'sebuah pelita kecil yang dijaga oleh doa dan solidaritas kawan.',
        ],
        [
          'Sebanyak apa pun gelap mencoba mengepung malam,',
          'satu pelita kecil—dan satu suara yang berkata “aku mendengarkan”—',
          'sudah cukup untuk menuntun langkah kita pulang dengan selamat.',
        ],
      ],
    },
  },
  {
    id: 'lot-17',
    lotCode: 'Lot 13',
    category: 'abstrak-puisi',
    categoryLabel: 'Abstrak & Puisi',
    title: 'Sayap Merdeka di Langit Lila',
    artist: 'Lintang Maharani',
    artistOrigin: 'Bantul, Yogyakarta',
    year: '2026',
    medium: 'Abstrak cat air & kaligrafi tinta emas di atas kertas katun cold-press',
    dimensions: '45 × 60 cm (termasuk bingkai kayu putih)',
    image: '/src/assets/images/abstract_sayap_merdeka_1796834550575.jpg',
    imageAlt:
      'Lukisan abstrak cat air sapuan menyerupai sayap transparan bernuansa lavender, biru langit, mawar, dan goresan tinta emas halus',
    curatorialNote:
      'Sapuan diagonal yang ringan dan lapang merayakan kemerdekaan batin untuk bermimpi, berkarya, dan terbang setinggi harapan tanpa dibatasi oleh kotak-kotak stigma.',
    openingBid: 650000,
    currentBid: 1000000,
    minIncrement: 50000,
    initialBids: [
      {
        id: 'seed-17-1',
        referenceCode: 'LTY-LOT13-1632',
        bidderName: 'Raka W. (Yogyakarta)',
        amount: 1000000,
        note: 'Warnanya cerah, ringan, dan penuh harapan!',
        timestampLabel: 'Hari ini · 07:30',
      },
    ],
    poem: {
      title: 'Sayap Merdeka di Langit Lila',
      excerpt: [
        'Langit tidak pernah sempit bagi sayap yang jujur,',
        'biar kami terbang dengan warna kami sendiri.',
      ],
      stanzas: [
        [
          'Terlalu lama kami diminta melipat sayap agar muat di ruang sempit,',
          'mengecilkan tawa, menyamarkan mimpi, dan meminta maaf atas warna sendiri.',
        ],
        [
          'Hari ini kami membuka jendela seluas langit biru dan lila,',
          'membiarkan angin membawa tinta emas dan doa-doa paling jujur,',
          'sebab langit tidak pernah sempit bagi sayap yang merdeka.',
        ],
        [
          'Terbanglah tinggi, sahut-menyahutlah bersama kawan,',
          'dunia jauh lebih indah ketika setiap jiwa diizinkan menjadi dirinya sendiri.',
        ],
      ],
    },
  },
  {
    id: 'lot-05',
    lotCode: 'Lot 14',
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
        referenceCode: 'LTY-LOT14-1304',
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
    lotCode: 'Lot 15',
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
        referenceCode: 'LTY-LOT15-1511',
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
    lotCode: 'Lot 16',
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
        referenceCode: 'LTY-LOT16-0993',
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
    lotCode: 'Lot 17',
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
        referenceCode: 'LTY-LOT17-1177',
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
