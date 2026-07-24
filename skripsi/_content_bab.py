# -*- coding: utf-8 -*-
# Konten BAB I–V. Dieksekusi dalam namespace build_docx.py (akses doc, p, bab, dst.)

# ===================================================================
# BAB I PENDAHULUAN
# ===================================================================
bab("I", "PENDAHULUAN")
sub("I", "1.1", "Latar Belakang")
p("Perkembangan teknologi informasi pada era modern telah membawa perubahan besar dalam "
  "berbagai bidang, termasuk dalam pengelolaan administrasi dan pelayanan pada pemerintahan. "
  "Penggunaan sistem informasi berbasis komputer dinilai mampu meningkatkan efektivitas, "
  "efisiensi, serta ketepatan dalam pengolahan data dibandingkan dengan sistem manual. "
  "Menurut Jogiyanto (2005), sistem informasi merupakan suatu sistem di dalam organisasi yang "
  "mempertemukan kebutuhan pengolahan transaksi harian, mendukung operasi, bersifat manajerial, "
  "serta menyediakan laporan-laporan yang diperlukan oleh pihak tertentu. Oleh karena itu, "
  "penerapan sistem informasi menjadi kebutuhan penting bagi berbagai instansi, termasuk "
  "pemerintahan desa sebagai unit pemerintahan terdepan yang langsung melayani masyarakat. "
  "Penyelenggaraan pemerintahan desa diatur dalam Undang-Undang Nomor 6 Tahun 2014 tentang "
  "Desa, sedangkan pengelolaan data penduduk berpedoman pada Undang-Undang Nomor 24 Tahun "
  "2013 tentang Administrasi Kependudukan.")
p("Desa Waru-Waru merupakan salah satu desa di kawasan kepulauan Kecamatan Bungku Selatan, "
  "Kabupaten Morowali, Provinsi Sulawesi Tengah, yang sebagian besar wilayahnya berhadapan "
  "dengan perairan Laut Banda. Sebagai desa pesisir, sebagian besar masyarakatnya bermata "
  "pencaharian di sektor perikanan dan kelautan. Pemerintah desa setiap hari melayani kebutuhan "
  "administrasi warga, seperti pencatatan data penduduk dan kartu keluarga, penerbitan surat "
  "keterangan, pencatatan perubahan data kependudukan (kelahiran, kematian, dan pindah), serta "
  "penyampaian informasi dan pengumuman desa.")
p("Saat ini sebagian besar proses tersebut masih dilakukan secara manual menggunakan buku "
  "register, arsip kertas, dan aplikasi perkantoran sederhana. Kondisi ini menimbulkan beberapa "
  "permasalahan. Pertama, data penduduk dan kartu keluarga sulit diperbarui dan rentan hilang "
  "atau rusak karena tidak memiliki cadangan digital. Kedua, pelayanan surat-menyurat berjalan "
  "lambat karena warga harus datang langsung ke kantor desa, menunggu antrian, dan petugas "
  "menulis surat secara manual. Ketiga, rekapitulasi data kependudukan untuk keperluan laporan "
  "membutuhkan waktu lama karena harus menghitung ulang dari arsip. Keempat, informasi resmi "
  "desa seperti berita dan pengumuman tidak tersampaikan secara luas dan cepat kepada masyarakat.")
p("Berdasarkan kondisi tersebut, diperlukan sebuah Sistem Informasi Kependudukan berbasis "
  "website yang mampu mengelola data penduduk, kartu keluarga, wilayah, layanan persuratan, "
  "laporan perubahan data, antrian pelayanan, bantuan sosial, serta penyebaran informasi desa "
  "secara terintegrasi, akurat, dan dapat diakses dari mana saja. Dengan sistem berbasis web, "
  "perangkat desa dapat mengelola data dengan lebih cepat, warga dapat mengajukan layanan secara "
  "daring, dan masyarakat memperoleh informasi desa secara terbuka.")
p("Berdasarkan uraian latar belakang tersebut, maka penulis mengangkat judul penelitian "
  "“Rancang Bangun Sistem Informasi Kependudukan Berbasis Website Study Kasus Desa Waru-Waru”.")

sub("I", "1.2", "Rumusan Masalah")
p("Berdasarkan latar belakang di atas, rumusan masalah dalam penelitian ini adalah bagaimana "
  "merancang dan membangun Sistem Informasi Kependudukan berbasis website pada Desa Waru-Waru "
  "yang dapat mengelola data penduduk, kartu keluarga, wilayah, layanan persuratan, laporan "
  "perubahan data, antrian pelayanan, serta informasi desa secara terintegrasi dengan hak akses "
  "bertingkat?")

sub("I", "1.3", "Batasan Masalah")
p("Agar pembahasan lebih terarah, penelitian ini dibatasi pada hal-hal berikut:", indent=False)
reset_num()
numbered("Sistem dibangun berbasis website menggunakan Next.js 16 (App Router), TypeScript, "
         "Supabase (PostgreSQL), dan Tailwind CSS.")
numbered("Sistem dibatasi pada empat tingkat hak akses, yaitu admin, operator, kepala dusun, "
         "dan warga.")
numbered("Modul yang dibangun meliputi: autentikasi dan manajemen akun; data penduduk; kartu "
         "keluarga; wilayah (dusun, RW, RT); jenis surat dan permohonan surat beserta cetak "
         "surat; laporan perubahan data (kelahiran, kematian, pindah, perubahan data); antrian "
         "pelayanan; bantuan sosial; berita dan kategori berita; pengumuman; statistik "
         "kependudukan; cetak laporan; serta log aktivitas.")
numbered("Warga dapat mengakses layanan mandiri berupa pengajuan surat, laporan perubahan data, "
         "data keluarga, profil, dan notifikasi.")
numbered("Pengujian sistem dilakukan menggunakan metode Black-Box Testing.")

sub("I", "1.4", "Tujuan dan Manfaat Penelitian")
subsub("I", "1.4.1", "Tujuan Penelitian")
p("Merancang dan membangun Sistem Informasi Kependudukan berbasis website pada Desa Waru-Waru "
  "yang dapat menyajikan dan mengelola data kependudukan serta layanan desa secara cepat, "
  "akurat, dan transparan, sehingga membantu perangkat desa dalam pelayanan administrasi dan "
  "memudahkan warga dalam memperoleh layanan.")
subsub("I", "1.4.2", "Manfaat Penelitian")
bullet("Mempermudah perangkat desa dalam mengelola data penduduk, kartu keluarga, dan wilayah "
       "secara digital dan terpusat.")
bullet("Mempercepat pelayanan surat-menyurat dan pencatatan laporan perubahan data kependudukan.")
bullet("Mengurangi risiko kehilangan dan kerusakan arsip karena data tersimpan secara digital.")
bullet("Mempermudah penyusunan rekapitulasi dan laporan data kependudukan.")
bullet("Meningkatkan keterbukaan informasi desa melalui berita, pengumuman, dan statistik yang "
       "dapat diakses publik.")

sub("I", "1.5", "Sistematika Penulisan")
p("BAB I PENDAHULUAN, berisi latar belakang, rumusan masalah, batasan masalah, tujuan dan "
  "manfaat penelitian, serta sistematika penulisan.", indent=False, space_after=4)
p("BAB II LANDASAN TEORI, menjelaskan teori yang relevan meliputi sistem informasi kependudukan, "
  "sistem informasi, teknologi yang digunakan, basis data relasional, pendekatan terstruktur "
  "(flowchart, context diagram, DFD, ERD, kamus data), dan black-box testing.", indent=False, space_after=4)
p("BAB III METODE PENELITIAN, berisi metode pengumpulan data, jenis penelitian, metode "
  "pengembangan sistem, perancangan sistem (diagram konteks, DFD, ERD, flowchart, perancangan "
  "tabel), metode pengujian, serta desain antarmuka.", indent=False, space_after=4)
p("BAB IV IMPLEMENTASI DAN PEMBAHASAN, menjelaskan perangkat yang digunakan, prosedur "
  "pengoperasian, antarmuka sistem, serta hasil pengujian black-box.", indent=False, space_after=4)
p("BAB V PENUTUP, berisi kesimpulan dan saran untuk pengembangan selanjutnya.", indent=False)

# ===================================================================
# BAB II LANDASAN TEORI
# ===================================================================
bab("II", "LANDASAN TEORI")
sub("II", "2.1", "Sistem Informasi Kependudukan")
p("Sistem Informasi Kependudukan adalah sistem yang digunakan untuk mengelola data penduduk "
  "beserta seluruh peristiwa kependudukan dalam suatu wilayah administratif. Pada tingkat desa, "
  "sistem ini berfungsi mencatat data penduduk dan kartu keluarga, melayani penerbitan surat "
  "keterangan, mencatat perubahan data seperti kelahiran, kematian, dan perpindahan penduduk, "
  "serta menyajikan informasi kependudukan secara akurat dan mutakhir. Penerapan sistem "
  "informasi kependudukan berbasis web memungkinkan pelayanan dilakukan lebih cepat dan data "
  "tersimpan secara terpusat.")

sub("II", "2.2", "Sistem Informasi")
subsub("II", "2.2.1", "Pengertian Sistem")
p("Sistem adalah kumpulan dari elemen-elemen yang saling berinteraksi untuk mencapai suatu "
  "tujuan tertentu. Menurut Jogiyanto (2005), sistem merupakan kesatuan yang terdiri atas "
  "komponen atau elemen yang saling berhubungan dan bekerja sama untuk mencapai suatu hasil "
  "yang diinginkan. Karakteristik suatu sistem antara lain memiliki komponen, batasan, "
  "lingkungan, masukan, proses, keluaran, serta umpan balik.")
subsub("II", "2.2.2", "Pengertian Informasi")
p("Informasi adalah data yang telah diproses sehingga memiliki arti bagi penerima dan berguna "
  "untuk pengambilan keputusan. McLeod (2004) menyatakan bahwa kualitas informasi sangat "
  "bergantung pada tiga hal utama, yaitu akurasi (bebas kesalahan), ketepatan waktu (tersedia "
  "saat dibutuhkan), dan relevansi (sesuai dengan kebutuhan pengguna).")
subsub("II", "2.2.3", "Pengertian Sistem Informasi")
p("Sistem informasi adalah kombinasi teratur dari orang-orang, perangkat keras, perangkat lunak, "
  "jaringan komunikasi, sumber daya data, serta kebijakan dan prosedur yang menyimpan, mengambil, "
  "mengubah, dan mendistribusikan informasi dalam suatu organisasi (O’Brien & Marakas, 2010).")

sub("II", "2.3", "Teknologi Pengembangan Sistem")
subsub("II", "2.3.1", "Next.js")
p("Next.js adalah framework React open-source yang dikembangkan oleh Vercel untuk membangun "
  "aplikasi web modern berbasis server dan client. Next.js mendukung routing berbasis folder, "
  "server-side rendering (SSR), static site generation (SSG), serta API routes. Dalam penelitian "
  "ini digunakan Next.js 16 dengan App Router sebagai kerangka utama sistem (Vercel, 2025), "
  "dengan React (Meta Open Source, 2025) sebagai pustaka antarmuka dasarnya.")
subsub("II", "2.3.2", "TypeScript")
p("TypeScript adalah superset dari JavaScript yang menambahkan fitur static typing. Penggunaan "
  "TypeScript membantu mengurangi kesalahan penulisan kode karena tipe data telah didefinisikan "
  "sejak awal, sehingga struktur data dan logika aplikasi menjadi lebih teratur, aman, dan mudah "
  "dipelihara.")
subsub("II", "2.3.3", "Supabase")
p("Supabase adalah platform Backend-as-a-Service yang menyediakan layanan basis data, "
  "autentikasi, penyimpanan, dan API. Pada penelitian ini Supabase digunakan sebagai layanan "
  "backend untuk mengelola autentikasi pengguna dan seluruh data kependudukan. Supabase juga "
  "mendukung Row Level Security (RLS) yang digunakan untuk membatasi akses data berdasarkan "
  "peran pengguna.")
subsub("II", "2.3.4", "PostgreSQL")
p("PostgreSQL adalah sistem manajemen basis data relasional yang bersifat open-source dan "
  "mendukung fitur lanjutan seperti foreign key, trigger, view, dan stored procedure "
  "(The PostgreSQL Global Development Group, 2025). Dalam "
  "penelitian ini PostgreSQL (melalui Supabase) digunakan untuk menyimpan data penduduk, kartu "
  "keluarga, wilayah, surat, laporan, dan data lainnya secara terstruktur dan saling berelasi.")
subsub("II", "2.3.5", "Tailwind CSS")
p("Tailwind CSS adalah framework CSS berbasis utility-first yang digunakan untuk membangun "
  "antarmuka pengguna secara responsif dan konsisten (Tailwind Labs, 2025). Dalam sistem ini, "
  "Tailwind CSS digunakan "
  "agar tampilan rapi, modern, dan mudah menyesuaikan berbagai ukuran layar.")

sub("II", "2.4", "Basis Data Relasional")
p("Basis data (database) adalah kumpulan data yang saling berhubungan yang disimpan secara "
  "terstruktur sehingga dapat diakses, dikelola, dan diperbarui dengan mudah. Menurut Connolly & "
  "Begg (2015), basis data merupakan kumpulan data terintegrasi yang digunakan bersama oleh "
  "berbagai pengguna dalam suatu organisasi. Basis data relasional mengorganisasikan data ke "
  "dalam tabel-tabel dua dimensi yang terdiri atas baris (record) dan kolom (atribut), dengan "
  "keterhubungan antar tabel melalui kunci (primary key dan foreign key).")

sub("II", "2.5", "Pendekatan Terstruktur dalam Perancangan Sistem")
subsub("II", "2.5.1", "Pengertian Pendekatan Terstruktur")
p("Pendekatan terstruktur adalah metode perancangan sistem yang menekankan pemecahan masalah "
  "secara sistematis, logis, dan berurutan dengan alat-alat bantu yang baku. Menurut Jogiyanto "
  "(2005), pendekatan ini bertujuan menghasilkan sistem yang mudah dipahami, dikembangkan, dan "
  "dipelihara karena setiap proses diuraikan secara hierarkis dari tingkat umum hingga rinci. "
  "Rosa & Shalahuddin (2018) menambahkan bahwa pendekatan terstruktur memanfaatkan alat bantu "
  "seperti flowchart, diagram konteks, DFD, dan ERD untuk memodelkan sistem.")
subsub("II", "2.5.2", "Flowchart")
p("Flowchart atau diagram alir adalah representasi grafis dari langkah-langkah suatu proses "
  "menggunakan simbol-simbol standar. Simbol-simbol umum dalam flowchart ditunjukkan pada tabel "
  "berikut.")
symbol_table("II", "Simbol-simbol Flowchart", [
    ("terminator.png", "Terminator, menyatakan awal (Mulai) dan akhir (Selesai) dari proses."),
    ("process.png", "Proses, menyatakan tindakan atau pengolahan yang dilakukan oleh sistem."),
    ("io.png", "Input/Output, menyatakan proses pemasukan data atau penampilan keluaran."),
    ("decision.png", "Keputusan (decision), menyatakan percabangan kondisi (ya atau tidak)."),
    ("flowline.png", "Garis alir (flow line), menyatakan arah aliran proses."),
])
subsub("II", "2.5.3", "Context Diagram")
p("Context diagram adalah diagram yang menggambarkan sistem secara keseluruhan beserta batasan "
  "sistem dan entitas luar yang berinteraksi dengannya. Menurut Kendall & Kendall (2014), context "
  "diagram merupakan level tertinggi dari Data Flow Diagram yang hanya menampilkan satu proses "
  "utama serta aliran data yang masuk dan keluar. Simbol-simbol yang digunakan pada diagram "
  "konteks ditunjukkan pada tabel berikut.")
symbol_table("II", "Simbol Diagram Konteks", [
    ("entity.png", "Entitas luar, pihak yang berinteraksi dengan sistem (mis. admin, warga)."),
    ("proc-blue.png", "Proses, proses tunggal yang mewakili keseluruhan sistem."),
    ("flow.png", "Aliran data, data yang masuk ke atau keluar dari sistem."),
])
subsub("II", "2.5.4", "Data Flow Diagram (DFD)")
p("Data Flow Diagram (DFD) adalah alat perancangan yang menggambarkan aliran data dalam sistem, "
  "mulai dari proses, penyimpanan data (data store), hingga entitas luar (Whitten et al., 2004). "
  "DFD disusun bertingkat, "
  "mulai dari diagram konteks (level 0), DFD level 1 yang merinci proses utama, hingga level "
  "berikutnya bila diperlukan. Simbol-simbol yang digunakan pada DFD ditunjukkan pada tabel "
  "berikut.")
symbol_table("II", "Simbol Data Flow Diagram (DFD)", [
    ("entity.png", "Entitas luar, sumber atau tujuan data di luar sistem."),
    ("proc-green.png", "Proses, kegiatan yang mengolah data masukan menjadi keluaran."),
    ("datastore.png", "Data store, tempat penyimpanan data (tabel pada basis data)."),
    ("flow.png", "Aliran data, perpindahan data antar entitas, proses, dan data store."),
])
subsub("II", "2.5.5", "Entity Relationship Diagram (ERD)")
p("Entity Relationship Diagram (ERD) adalah diagram yang menggambarkan hubungan antar entitas "
  "(tabel) dalam basis data beserta atribut dan kardinalitasnya. ERD digunakan untuk merancang "
  "struktur basis data agar data tersimpan secara konsisten dan tidak redundan. Simbol-simbol "
  "yang digunakan pada ERD ditunjukkan pada tabel berikut.")
symbol_table("II", "Simbol Entity Relationship Diagram (ERD)", [
    ("erd-entity.png", "Entitas, objek/tabel data (mis. penduduk, kartu_keluarga, berita)."),
    ("erd-attr.png", "Atribut, kolom data; PK menandai primary key dan FK menandai foreign key."),
    ("erd-relasi.png", "Relasi dan kardinalitas, hubungan antar entitas (1 ke 1, 1 ke N)."),
])
subsub("II", "2.5.6", "Kamus Data")
p("Kamus data adalah kumpulan definisi dari setiap elemen data yang digunakan dalam sistem, "
  "mencakup nama, tipe, panjang, dan deskripsi data. Kamus data berfungsi sebagai pusat referensi "
  "agar setiap elemen data memiliki definisi yang jelas dan tidak ambigu.")

sub("II", "2.6", "Metode Pengujian Sistem (Black-Box Testing)")
p("Black-Box Testing adalah metode pengujian perangkat lunak yang menguji fungsi-fungsi sistem "
  "tanpa melihat struktur kode di dalamnya. Pengujian ini berfokus pada masukan dan keluaran "
  "untuk memastikan sistem berjalan sesuai spesifikasi kebutuhan. Menurut Pressman (2015), "
  "black-box testing bertujuan menemukan kesalahan pada antarmuka, struktur data, performa, "
  "serta inisialisasi dan terminasi.")

sub("II", "2.7", "Tinjauan Pustaka")
p("Penelitian mengenai sistem informasi desa dan sistem informasi kependudukan berbasis web telah "
  "banyak dilakukan, antara lain pengembangan sistem informasi desa untuk pelayanan administrasi "
  "dan keterbukaan informasi publik. Secara umum penelitian-penelitian tersebut menunjukkan bahwa "
  "digitalisasi pelayanan desa mampu mempercepat proses administrasi dan meningkatkan kualitas "
  "pelayanan. Penelitian ini memiliki kesamaan pada tujuan digitalisasi pelayanan desa, namun "
  "berbeda pada cakupan modul dan teknologi yang digunakan, yaitu pemanfaatan Next.js 16 dan "
  "Supabase dengan keamanan berbasis Row Level Security, serta penyesuaian terhadap karakteristik "
  "Desa Waru-Waru sebagai desa pesisir/kepulauan.")

# ===================================================================
# BAB III METODE PENELITIAN
# ===================================================================
bab("III", "METODE PENELITIAN")
sub("III", "3.1", "Metode Pengumpulan Data")
subsub("III", "3.1.1", "Wawancara")
p("Wawancara dilakukan dengan perangkat Desa Waru-Waru untuk menggali informasi mengenai alur "
  "pelayanan administrasi, jenis surat yang sering diajukan warga, prosedur pencatatan perubahan "
  "data penduduk, serta permasalahan yang dihadapi pada sistem manual.")
subsub("III", "3.1.2", "Observasi")
p("Observasi dilakukan dengan mengamati secara langsung proses pelayanan di kantor desa, mulai "
  "dari pencatatan data penduduk, antrian pelayanan, hingga penerbitan surat keterangan.")
subsub("III", "3.1.3", "Dokumentasi")
p("Dokumentasi dilakukan dengan mengumpulkan dan mempelajari dokumen pendukung seperti format "
  "surat, data dusun, serta arsip kependudukan yang digunakan desa.")
subsub("III", "3.1.4", "Studi Pustaka")
p("Studi pustaka dilakukan dengan mempelajari buku, jurnal, dan dokumentasi teknologi yang "
  "berkaitan dengan sistem informasi, basis data, pendekatan terstruktur, serta teknologi "
  "Next.js, Supabase, dan PostgreSQL.")

sub("III", "3.2", "Jenis Penelitian")
p("Jenis penelitian yang digunakan adalah penelitian dan pengembangan (research and development) "
  "yang menghasilkan produk berupa perangkat lunak, yaitu Sistem Informasi Kependudukan berbasis "
  "website pada Desa Waru-Waru, beserta pengujiannya.")

sub("III", "3.3", "Metode Pengembangan Sistem")
p("Pengembangan sistem menggunakan pendekatan terstruktur dengan tahapan analisis kebutuhan, "
  "perancangan sistem (diagram konteks, DFD, ERD, flowchart, dan perancangan tabel), implementasi "
  "(pengkodean), serta pengujian sistem menggunakan metode Black-Box. Tahapan ini dilakukan "
  "secara berurutan sehingga setiap tahap menjadi dasar bagi tahap berikutnya.")

sub("III", "3.4", "Perancangan Sistem")
subsub("III", "3.4.1", "Diagram Konteks")
p("Diagram konteks menggambarkan sistem secara keseluruhan beserta entitas luar yang "
  "berinteraksi, yaitu admin/operator, kepala dusun, warga, dan pengunjung publik. Diagram "
  "konteks sistem ditunjukkan pada gambar berikut.")
figure("III", "diagram-konteks.png", "Diagram Konteks Sistem Informasi Kependudukan Desa Waru-Waru")
subsub("III", "3.4.2", "Data Flow Diagram (DFD) Level 1")
p("DFD Level 1 merupakan dekomposisi dari diagram konteks menjadi tujuh proses utama, yaitu "
  "autentikasi dan akun, pengelolaan data kependudukan, layanan surat, laporan perubahan, "
  "antrian pelayanan, informasi publik, serta pelaporan dan cetak, beserta penyimpanan datanya.")
figure("III", "dfd-level1.png", "DFD Level 1 Sistem Informasi Kependudukan Desa Waru-Waru")
subsub("III", "3.4.3", "Entity Relationship Diagram (ERD)")
p("ERD menggambarkan hubungan antar entitas pada basis data sistem, seperti relasi antara "
  "penduduk dengan kartu keluarga, dusun, profil akun, permohonan surat, laporan perubahan, dan "
  "bantuan sosial. ERD sistem ditunjukkan pada gambar berikut.")
figure("III", "erd.png", "Entity Relationship Diagram (ERD) Sistem")
subsub("III", "3.4.4", "Flowchart Sistem")
p("Flowchart sistem menggambarkan alur logika proses pada sistem. Gambar berikut menunjukkan "
  "flowchart proses login dan penentuan hak akses pengguna.")
figure("III", "flowchart-login.png", "Flowchart Login dan Hak Akses")
p("Selanjutnya, flowchart proses pengajuan surat oleh warga hingga penerbitan surat oleh "
  "operator ditunjukkan pada gambar berikut.")
figure("III", "flowchart-surat.png", "Flowchart Pengajuan Surat")

subsub("III", "3.4.5", "Perancangan Tabel")
p("Perancangan tabel menjelaskan struktur tabel basis data yang digunakan dalam sistem. Berikut "
  "rincian struktur masing-masing tabel.")

design_table("III", "Tabel Profiles", "profiles", "id", [
    ("id", "UUID", "Primary key, terhubung ke auth.users"),
    ("role", "TEXT", "Peran: admin/operator/kadus/warga"),
    ("penduduk_id", "UUID", "Foreign key ke penduduk"),
    ("nama_lengkap", "TEXT", "Nama tampilan akun"),
    ("no_hp", "TEXT", "Nomor telepon"),
    ("is_active", "BOOLEAN", "Status aktif akun"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat"),
    ("updated_at", "TIMESTAMPTZ", "Waktu diperbarui")])

design_table("III", "Tabel Dusun", "dusun", "id", [
    ("id", "SERIAL", "Primary key"),
    ("nama_dusun", "VARCHAR(50)", "Nama dusun"),
    ("kadus_id", "UUID", "Foreign key ke profiles (kepala dusun)"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel RW", "rw", "id", [
    ("id", "SERIAL", "Primary key"),
    ("dusun_id", "INTEGER", "Foreign key ke dusun"),
    ("no_rw", "VARCHAR(3)", "Nomor RW"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel RT", "rt", "id", [
    ("id", "SERIAL", "Primary key"),
    ("rw_id", "INTEGER", "Foreign key ke rw"),
    ("no_rt", "VARCHAR(3)", "Nomor RT"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel Kartu Keluarga", "kartu_keluarga", "no_kk", [
    ("no_kk", "VARCHAR(16)", "Primary key, nomor KK"),
    ("alamat", "TEXT", "Alamat keluarga"),
    ("dusun_id", "INTEGER", "Foreign key ke dusun"),
    ("rw", "VARCHAR(3)", "Nomor RW"),
    ("rt", "VARCHAR(3)", "Nomor RT"),
    ("kepala_keluarga_id", "UUID", "Foreign key ke penduduk (kepala keluarga)"),
    ("tgl_terbit", "DATE", "Tanggal terbit KK"),
    ("status", "VARCHAR(10)", "Status KK (Aktif/Tidak Aktif)"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat"),
    ("updated_at", "TIMESTAMPTZ", "Waktu diperbarui")])

design_table("III", "Tabel Penduduk", "penduduk", "id", [
    ("id", "UUID", "Primary key"),
    ("nik", "VARCHAR(16)", "NIK penduduk, unik"),
    ("no_kk", "VARCHAR(16)", "Foreign key ke kartu_keluarga"),
    ("hubungan_keluarga", "VARCHAR(20)", "Hubungan dalam keluarga"),
    ("nama_lengkap", "VARCHAR(100)", "Nama lengkap"),
    ("tempat_lahir", "VARCHAR(50)", "Tempat lahir"),
    ("tanggal_lahir", "DATE", "Tanggal lahir"),
    ("jenis_kelamin", "CHAR(1)", "L/P"),
    ("gol_darah", "VARCHAR(2)", "Golongan darah"),
    ("agama", "VARCHAR(20)", "Agama"),
    ("status_perkawinan", "VARCHAR(20)", "Status perkawinan"),
    ("pendidikan", "VARCHAR(30)", "Pendidikan terakhir"),
    ("pekerjaan", "VARCHAR(50)", "Pekerjaan"),
    ("nama_ayah", "VARCHAR(100)", "Nama ayah"),
    ("nama_ibu", "VARCHAR(100)", "Nama ibu"),
    ("alamat", "TEXT", "Alamat tempat tinggal"),
    ("dusun_id", "INTEGER", "Foreign key ke dusun"),
    ("rw", "VARCHAR(3)", "Nomor RW"),
    ("rt", "VARCHAR(3)", "Nomor RT"),
    ("status_tinggal", "VARCHAR(15)", "Status tinggal"),
    ("foto_url", "TEXT", "URL foto penduduk"),
    ("qr_token", "VARCHAR(64)", "Token QR untuk verifikasi"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat"),
    ("updated_at", "TIMESTAMPTZ", "Waktu diperbarui")])

design_table("III", "Tabel Jenis Surat", "jenis_surat", "id", [
    ("id", "SERIAL", "Primary key"),
    ("nama_surat", "VARCHAR(100)", "Nama jenis surat"),
    ("kode", "VARCHAR(10)", "Kode surat, unik"),
    ("template_dokumen", "TEXT", "Template dokumen surat"),
    ("syarat", "TEXT", "Syarat pengajuan"),
    ("aktif", "BOOLEAN", "Status aktif"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel Permohonan Surat", "permohonan_surat", "id", [
    ("id", "UUID", "Primary key"),
    ("penduduk_id", "UUID", "Foreign key ke penduduk (pemohon)"),
    ("jenis_surat_id", "INTEGER", "Foreign key ke jenis_surat"),
    ("tujuan", "TEXT", "Tujuan/keperluan surat"),
    ("keterangan", "TEXT", "Keterangan tambahan"),
    ("dokumen_pendukung_url", "TEXT[]", "Daftar URL dokumen pendukung"),
    ("status", "VARCHAR(20)", "menunggu/diproses/disetujui/ditolak"),
    ("operator_id", "UUID", "Foreign key ke profiles (operator)"),
    ("file_surat_url", "TEXT", "URL berkas surat terbit"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat"),
    ("updated_at", "TIMESTAMPTZ", "Waktu diperbarui")])

design_table("III", "Tabel Laporan Perubahan", "laporan_perubahan", "id", [
    ("id", "UUID", "Primary key"),
    ("penduduk_id", "UUID", "Foreign key ke penduduk"),
    ("jenis_laporan", "VARCHAR(20)", "kelahiran/kematian/pindah/perubahan_data"),
    ("data_json", "JSONB", "Data detail laporan"),
    ("file_pendukung_url", "TEXT[]", "Daftar URL dokumen pendukung"),
    ("status", "VARCHAR(20)", "menunggu/diverifikasi/ditolak"),
    ("operator_id", "UUID", "Foreign key ke profiles"),
    ("catatan_operator", "TEXT", "Catatan dari operator"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat"),
    ("updated_at", "TIMESTAMPTZ", "Waktu diperbarui")])

design_table("III", "Tabel Antrian", "antrian", "id", [
    ("id", "UUID", "Primary key"),
    ("no_antrian", "INTEGER", "Nomor antrian harian"),
    ("layanan", "VARCHAR(50)", "Jenis layanan"),
    ("warga_id", "UUID", "Foreign key ke profiles (opsional)"),
    ("nama_warga", "TEXT", "Nama warga"),
    ("status", "VARCHAR(10)", "menunggu/dipanggil/selesai/batal"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel Bantuan Sosial", "bantuan_sosial", "id", [
    ("id", "UUID", "Primary key"),
    ("penduduk_id", "UUID", "Foreign key ke penduduk"),
    ("program", "VARCHAR", "Nama program (PKH/BPNT/BLT)"),
    ("tahun", "INTEGER", "Tahun bantuan"),
    ("status_penerima", "VARCHAR", "Status penerima"),
    ("keterangan", "TEXT", "Keterangan"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel Berita", "berita", "id", [
    ("id", "UUID", "Primary key"),
    ("judul", "VARCHAR(200)", "Judul berita"),
    ("slug", "VARCHAR(220)", "Slug URL, unik (otomatis)"),
    ("ringkasan", "TEXT", "Ringkasan berita"),
    ("isi", "TEXT", "Isi berita"),
    ("kategori", "VARCHAR(50)", "Kategori berita"),
    ("gambar_url", "TEXT", "URL gambar sampul"),
    ("status", "VARCHAR(12)", "draft/publikasi"),
    ("penulis_id", "UUID", "Foreign key ke profiles"),
    ("dilihat", "INTEGER", "Jumlah kali dilihat"),
    ("published_at", "TIMESTAMPTZ", "Waktu publikasi"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat"),
    ("updated_at", "TIMESTAMPTZ", "Waktu diperbarui")])

design_table("III", "Tabel Kategori Berita", "kategori_berita", "id", [
    ("id", "UUID", "Primary key"),
    ("nama", "VARCHAR(60)", "Nama kategori, unik"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel Pengumuman", "pengumuman", "id", [
    ("id", "UUID", "Primary key"),
    ("judul", "VARCHAR", "Judul pengumuman"),
    ("isi", "TEXT", "Isi pengumuman"),
    ("created_by", "UUID", "Foreign key ke profiles"),
    ("published_at", "TIMESTAMPTZ", "Waktu publikasi"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel Notifikasi", "notifikasi", "id", [
    ("id", "UUID", "Primary key"),
    ("user_id", "UUID", "Foreign key ke profiles (penerima)"),
    ("judul", "VARCHAR", "Judul notifikasi"),
    ("pesan", "TEXT", "Isi pesan"),
    ("dibaca", "BOOLEAN", "Status sudah dibaca"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

design_table("III", "Tabel Log Aktivitas", "log_aktivitas", "id", [
    ("id", "UUID", "Primary key"),
    ("user_id", "UUID", "Foreign key ke profiles"),
    ("aksi", "VARCHAR", "Jenis aksi"),
    ("deskripsi", "TEXT", "Deskripsi aktivitas"),
    ("ip_address", "VARCHAR", "Alamat IP"),
    ("created_at", "TIMESTAMPTZ", "Waktu dibuat")])

sub("III", "3.5", "Metode Pengujian Sistem")
p("Pengujian sistem dilakukan menggunakan metode Black-Box Testing, yaitu menguji setiap fungsi "
  "sistem berdasarkan masukan dan keluaran tanpa melihat struktur kode. Hasil pengujian "
  "dibandingkan dengan hasil yang diharapkan untuk memastikan sistem berjalan sesuai kebutuhan.")

sub("III", "3.6", "Desain Sistem")
p("Desain antarmuka sistem dirancang dalam bentuk wireframe sebagai gambaran tata letak halaman "
  "sebelum diimplementasikan. Berikut beberapa rancangan antarmuka utama sistem.")
figure("III", "wf-beranda.png", "Wireframe Halaman Beranda")
figure("III", "wf-login.png", "Wireframe Halaman Login")
figure("III", "wf-dashboard.png", "Wireframe Dashboard")
figure("III", "wf-tabel.png", "Wireframe Halaman Data")
figure("III", "wf-form.png", "Wireframe Form Input Data")
figure("III", "wf-detail.png", "Wireframe Halaman Detail Berita")

# ===================================================================
# BAB IV IMPLEMENTASI DAN PEMBAHASAN
# ===================================================================
bab("IV", "IMPLEMENTASI DAN PEMBAHASAN")
sub("IV", "4.1", "Perangkat Sistem")
subsub("IV", "4.1.1", "Perangkat Keras (Hardware)")
p("Perangkat keras yang digunakan dalam pengembangan dan pengoperasian sistem adalah:", indent=False)
bullet("Laptop/PC dengan prosesor setara Intel Core i3 atau lebih tinggi.")
bullet("RAM minimal 4 GB.")
bullet("Penyimpanan minimal 128 GB.")
bullet("Koneksi internet.")
subsub("IV", "4.1.2", "Perangkat Lunak (Software)")
p("Perangkat lunak yang digunakan adalah:", indent=False)
bullet("Sistem operasi Windows.")
bullet("Peramban web (Google Chrome/Microsoft Edge).")
bullet("Node.js sebagai runtime JavaScript.")
bullet("Visual Studio Code sebagai editor kode.")
bullet("Next.js 16, TypeScript, dan Tailwind CSS untuk pengembangan antarmuka dan aplikasi.")
bullet("Supabase (PostgreSQL) sebagai basis data dan layanan backend.")

sub("IV", "4.2", "Prosedur Pengoperasian Sistem")
p("Pengguna mengakses sistem melalui peramban web. Pengunjung umum dapat melihat halaman publik "
  "(beranda, profil desa, berita, statistik, pengumuman, dan antrian) tanpa login. Untuk "
  "mengakses layanan, pengguna melakukan login sesuai perannya. Admin dan operator masuk ke "
  "dashboard administrasi untuk mengelola data kependudukan dan pelayanan, sedangkan warga masuk "
  "ke dashboard warga untuk mengajukan surat, melapor perubahan data, melihat data keluarga, dan "
  "menerima notifikasi. Sistem membatasi akses setiap peran melalui mekanisme proteksi rute dan "
  "Row Level Security pada basis data.")

sub("IV", "4.3", "Antarmuka Sistem")
subsub("IV", "4.3.1", "Antarmuka Halaman Publik")
_publik = [
    ("ss-beranda.png", "Halaman Beranda",
     "Halaman beranda menampilkan identitas desa, statistik ringkas penduduk, daftar layanan, "
     "alur pelayanan, sambutan aparatur, berita terkini, galeri, serta peta dan kontak desa."),
    ("ss-profil-desa.png", "Halaman Profil Desa",
     "Halaman profil desa memuat sejarah, visi-misi, struktur pemerintahan, wilayah, dan letak "
     "geografis Desa Waru-Waru."),
    ("ss-berita.png", "Halaman Berita",
     "Halaman berita menampilkan daftar berita desa dengan filter kategori dan berita utama."),
    ("ss-statistik.png", "Halaman Statistik",
     "Halaman statistik menyajikan data agregat kependudukan dalam bentuk grafik batang."),
    ("ss-pengumuman.png", "Halaman Pengumuman",
     "Halaman pengumuman memuat informasi resmi dari pemerintah desa."),
    ("ss-antrian.png", "Halaman Antrian Online",
     "Halaman antrian memungkinkan warga mengambil nomor antrian pelayanan secara daring."),
    ("ss-login.png", "Halaman Login",
     "Halaman login digunakan pengguna untuk masuk ke sistem sesuai perannya."),
    ("ss-register.png", "Halaman Registrasi",
     "Halaman registrasi digunakan warga untuk mendaftar akun dengan verifikasi NIK."),
]
for img, cap, desc in _publik:
    p(desc)
    figure("IV", img, cap, max_w=13, max_h=19)

subsub("IV", "4.3.2", "Antarmuka Dashboard Admin/Operator")
_admin = [
    ("ss-admin-dashboard.png", "Dashboard Admin", "Dashboard admin menampilkan ringkasan data kependudukan dan pelayanan."),
    ("ss-admin-penduduk.png", "Halaman Data Penduduk", "Halaman pengelolaan data penduduk dengan fitur pencarian, tambah, ubah, dan hapus."),
    ("ss-admin-penduduk-tambah.png", "Form Tambah Penduduk", "Form penambahan data penduduk baru."),
    ("ss-admin-kk.png", "Halaman Kartu Keluarga", "Halaman pengelolaan data kartu keluarga beserta anggotanya."),
    ("ss-admin-wilayah.png", "Halaman Wilayah", "Halaman pengelolaan dusun, RW, dan RT secara bertingkat."),
    ("ss-admin-jenis-surat.png", "Halaman Jenis Surat", "Halaman pengelolaan jenis surat yang dapat diajukan warga."),
    ("ss-admin-permohonan.png", "Halaman Permohonan Surat", "Halaman pemrosesan permohonan surat dan pencetakan surat."),
    ("ss-admin-laporan.png", "Halaman Laporan Perubahan", "Halaman verifikasi laporan perubahan data kependudukan."),
    ("ss-admin-antrian.png", "Halaman Antrian Pelayanan", "Halaman pengelolaan status antrian pelayanan."),
    ("ss-admin-bansos.png", "Halaman Bantuan Sosial", "Halaman pengelolaan data penerima bantuan sosial."),
    ("ss-admin-berita.png", "Halaman Kelola Berita", "Halaman pengelolaan berita desa."),
    ("ss-admin-berita-tambah.png", "Form Tulis Berita", "Form penulisan berita dengan slug otomatis."),
    ("ss-admin-kategori-berita.png", "Halaman Kategori Berita", "Halaman pengelolaan kategori berita."),
    ("ss-admin-pengumuman.png", "Halaman Pengumuman", "Halaman pengelolaan pengumuman desa."),
    ("ss-admin-statistik.png", "Halaman Statistik", "Halaman statistik kependudukan pada dashboard."),
    ("ss-admin-cetak-laporan.png", "Halaman Cetak Laporan", "Halaman pembuatan laporan siap cetak."),
    ("ss-admin-peta.png", "Halaman Peta Wilayah", "Halaman peta lokasi wilayah desa."),
    ("ss-admin-log.png", "Halaman Log Aktivitas", "Halaman riwayat aktivitas pengguna sistem."),
]
for img, cap, desc in _admin:
    p(desc)
    figure("IV", img, cap, max_w=14, max_h=10)

subsub("IV", "4.3.3", "Antarmuka Dashboard Warga")
_warga = [
    ("ss-warga-dashboard.png", "Dashboard Warga", "Dashboard warga menampilkan ringkasan permohonan dan informasi desa."),
    ("ss-warga-profil.png", "Halaman Profil Saya", "Halaman data akun dan data kependudukan warga."),
    ("ss-warga-keluarga.png", "Halaman Keluarga Saya", "Halaman kartu keluarga digital beserta anggota keluarga."),
    ("ss-warga-surat.png", "Halaman Ajukan Surat", "Halaman pengajuan surat oleh warga."),
    ("ss-warga-laporan.png", "Halaman Lapor Perubahan", "Halaman pelaporan perubahan data oleh warga."),
    ("ss-warga-notifikasi.png", "Halaman Notifikasi", "Halaman notifikasi status layanan warga."),
]
for img, cap, desc in _warga:
    p(desc)
    figure("IV", img, cap, max_w=14, max_h=10)

sub("IV", "4.4", "Pengujian Sistem (Black-Box Testing)")
p("Pengujian dilakukan terhadap fungsi-fungsi utama sistem. Hasil pengujian ditunjukkan pada "
  "tabel berikut.")
table_caption("IV", "Hasil Pengujian Black-Box")
make_table(["No", "Skenario Pengujian", "Hasil yang Diharapkan", "Hasil"],
           [[1, "Login dengan email dan password yang benar",
             "Berhasil masuk dan diarahkan ke dashboard sesuai peran", "Valid"],
            [2, "Login dengan password salah",
             "Login ditolak, tampil pesan “Email atau password salah”", "Valid"],
            [3, "Registrasi dengan NIK yang belum terdaftar pada data penduduk",
             "Pendaftaran ditolak, tampil pesan “NIK tidak ditemukan”", "Valid"],
            [4, "Registrasi dengan NIK yang sudah memiliki akun",
             "Ditolak, tampil pesan “NIK sudah terdaftar dengan akun lain”", "Valid"],
            [5, "Registrasi dengan password kurang dari 6 karakter",
             "Ditolak, tampil peringatan panjang password minimal 6", "Valid"],
            [6, "Menambah penduduk dengan NIK bukan 16 digit angka",
             "Ditolak, tampil validasi format NIK", "Valid"],
            [7, "Menambah penduduk tanpa memilih kartu keluarga",
             "Ditolak, tampil pesan kartu keluarga harus dipilih", "Valid"],
            [8, "Menghapus penduduk yang berstatus kepala keluarga",
             "Ditolak, data tidak dapat dihapus sebelum diganti", "Valid"],
            [9, "Menghapus kartu keluarga yang masih memiliki anggota",
             "Ditolak, anggota harus dipindah/dihapus dahulu", "Valid"],
            [10, "Menghapus dusun yang masih memiliki penduduk",
             "Ditolak disertai keterangan jumlah data terkait", "Valid"],
            [11, "Warga mengajukan surat tanpa memilih jenis surat",
             "Ditolak, jenis surat wajib dipilih", "Valid"],
            [12, "Mencetak surat yang belum berstatus disetujui",
             "Tombol cetak nonaktif sehingga surat tidak dapat dicetak", "Valid"],
            [13, "Operator menyetujui permohonan lalu mencetak surat",
             "Surat keterangan ber-kop desa berhasil dicetak", "Valid"],
            [14, "Warga mengirim laporan perubahan tanpa keterangan",
             "Ditolak, keterangan wajib diisi", "Valid"],
            [15, "Mengambil nomor antrian tanpa mengisi nama",
             "Ditolak, nama wajib diisi", "Valid"],
            [16, "Operator mengubah status antrian menjadi “dipanggil”",
             "Status berubah dan tampil di layar antrian publik", "Valid"],
            [17, "Menambah kategori berita dengan nama yang sudah ada",
             "Ditolak, tampil pesan kategori sudah ada", "Valid"],
            [18, "Memublikasikan berita berstatus publikasi",
             "Berita tampil pada halaman berita publik", "Valid"],
            [19, "Warga membuka URL halaman admin (/admin)",
             "Diarahkan kembali ke dashboard warga", "Valid"],
            [20, "Akun yang belum terhubung data penduduk membuka menu Keluarga",
             "Tampil keterangan “Data Keluarga Tidak Ditemukan”", "Valid"]],
           widths=[1.0, 6.0, 6.0, 1.6])
p("", space_after=4, indent=False)
p("Berdasarkan hasil pengujian black-box di atas, sistem tidak hanya menjalankan fungsi pada "
  "kondisi normal, tetapi juga menangani kondisi tidak normal (masukan tidak valid dan "
  "pelanggaran aturan data) dengan benar sesuai hasil yang diharapkan.")

# ===================================================================
# BAB V PENUTUP
# ===================================================================
bab("V", "PENUTUP")
sub("V", "5.1", "Kesimpulan")
p("Berdasarkan hasil penelitian dan pembahasan, dapat disimpulkan bahwa:", indent=False)
reset_num()
numbered("Telah berhasil dirancang dan dibangun Sistem Informasi Kependudukan berbasis website "
         "pada Desa Waru-Waru menggunakan Next.js 16, TypeScript, Supabase (PostgreSQL), dan "
         "Tailwind CSS dengan pendekatan terstruktur.")
numbered("Sistem mampu mengelola data penduduk, kartu keluarga, wilayah, layanan surat, laporan "
         "perubahan data, antrian pelayanan, bantuan sosial, berita, pengumuman, dan statistik "
         "kependudukan dengan empat tingkat hak akses (admin, operator, kepala dusun, dan warga).")
numbered("Hasil pengujian black-box menunjukkan seluruh fungsi utama sistem berjalan sesuai "
         "dengan yang diharapkan, sehingga sistem dapat membantu mempercepat pelayanan administrasi "
         "dan meningkatkan keterbukaan informasi desa.")
sub("V", "5.2", "Saran")
p("Beberapa saran untuk pengembangan selanjutnya:", indent=False)
reset_num()
numbered("Menambahkan fitur tanda tangan digital dan integrasi dengan data kependudukan resmi "
         "(Dukcapil) untuk validasi data.")
numbered("Menambahkan notifikasi melalui WhatsApp atau email agar warga lebih cepat menerima "
         "informasi status layanan.")
numbered("Mengembangkan aplikasi versi mobile agar lebih mudah diakses oleh masyarakat.")

# ===================================================================
# DAFTAR PUSTAKA
# ===================================================================
doc.add_page_break()
center("DAFTAR PUSTAKA", bold=True, size=14, space=12)
_pustaka = [
    "Connolly, T., & Begg, C. (2015). Database Systems: A Practical Approach to Design, "
    "Implementation, and Management (6th ed.). Pearson Education.",
    "Jogiyanto, H. M. (2005). Analisis dan Desain Sistem Informasi. Yogyakarta: Andi Offset.",
    "Kendall, K. E., & Kendall, J. E. (2014). Systems Analysis and Design (9th ed.). "
    "Pearson Education.",
    "McLeod, R. (2004). Sistem Informasi Manajemen. Jakarta: PT Indeks.",
    "Meta Open Source. (2025). React Documentation. Diakses dari https://react.dev.",
    "O’Brien, J. A., & Marakas, G. M. (2010). Management Information Systems (10th ed.). "
    "McGraw-Hill.",
    "Pressman, R. S. (2015). Software Engineering: A Practitioner’s Approach (7th ed.). "
    "McGraw-Hill.",
    "Republik Indonesia. (2013). Undang-Undang Nomor 24 Tahun 2013 tentang Perubahan atas "
    "Undang-Undang Nomor 23 Tahun 2006 tentang Administrasi Kependudukan. Jakarta.",
    "Republik Indonesia. (2014). Undang-Undang Nomor 6 Tahun 2014 tentang Desa. Jakarta.",
    "Rosa, A. S., & Shalahuddin, M. (2018). Rekayasa Perangkat Lunak Terstruktur dan "
    "Berorientasi Objek. Bandung: Informatika.",
    "Supabase. (2025). Supabase Documentation. Diakses dari https://supabase.com/docs.",
    "Tailwind Labs. (2025). Tailwind CSS Documentation. Diakses dari https://tailwindcss.com/docs.",
    "The PostgreSQL Global Development Group. (2025). PostgreSQL Documentation. Diakses dari "
    "https://www.postgresql.org/docs/.",
    "Vercel. (2025). Next.js Documentation. Diakses dari https://nextjs.org/docs.",
    "Whitten, J. L., Bentley, L. D., & Dittman, K. C. (2004). Systems Analysis and Design "
    "Methods (6th ed.). McGraw-Hill.",
]
for ref in _pustaka:
    par = doc.add_paragraph(); par.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    par.paragraph_format.left_indent = Cm(1.0)
    par.paragraph_format.first_line_indent = Cm(-1.0)
    par.paragraph_format.space_after = Pt(6)
    par.paragraph_format.line_spacing = 1.0  # 1 spasi dalam entri, jarak antar entri via space_after
    par.add_run(ref)

