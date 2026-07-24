# -*- coding: utf-8 -*-
"""Membangun naskah Tugas Akhir (.docx) SIPENDUK Desa Waru-Waru.
Konten murni berdasarkan proyek nyata (fitur, lib/schema.sql, tech stack).
Gambar (diagram/wireframe/screenshot) ditanam dari skripsi/img/.
Tabel perancangan & pengujian memakai TABEL Word asli (bukan gambar).
"""
import os, struct
from docx import Document
from docx.shared import Pt, Cm, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

IMG = "skripsi/img"
OUTFILE = "skripsi/Naskah TA - Titi Puspa.docx"

doc = Document()

# ---------- Pengaturan halaman & gaya ----------
sec = doc.sections[0]
sec.left_margin = Cm(4); sec.right_margin = Cm(3)
sec.top_margin = Cm(3); sec.bottom_margin = Cm(3)

normal = doc.styles["Normal"]
normal.font.name = "Times New Roman"
normal.font.size = Pt(12)
normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
normal.paragraph_format.line_spacing = 2.0
normal.paragraph_format.space_after = Pt(0)

for lvl, sz in [("Heading 1", 14), ("Heading 2", 12), ("Heading 3", 12), ("Heading 4", 12)]:
    st = doc.styles[lvl]
    st.font.name = "Times New Roman"
    st.font.size = Pt(sz)
    st.font.bold = True
    st.font.color.rgb = RGBColor(0, 0, 0)
    st.paragraph_format.space_before = Pt(12)
    st.paragraph_format.space_after = Pt(6)
    st.paragraph_format.line_spacing = 1.5

# Pastikan SELURUH gaya yang dipakai memakai Times New Roman
for sname in ["List Bullet", "List Number", "Caption", "Title", "Body Text"]:
    try:
        s = doc.styles[sname]
        s.font.name = "Times New Roman"
        if s.element.rPr is not None and s.element.rPr.rFonts is not None:
            s.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    except KeyError:
        pass

fig_no = {}; tab_no = {}
# Penomoran caption memakai angka Arab (bukan romawi)
AR = {"I": "1", "II": "2", "III": "3", "IV": "4", "V": "5"}


def png_size(path):
    with open(path, "rb") as f:
        d = f.read(26)
    return struct.unpack(">II", d[16:24])


def p(text="", align="justify", indent=True, bold=False, size=None, italic=False, space_after=0):
    par = doc.add_paragraph()
    par.paragraph_format.space_after = Pt(space_after)
    if align == "justify":
        par.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    elif align == "center":
        par.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif align == "right":
        par.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    if indent and align == "justify":
        par.paragraph_format.first_line_indent = Cm(1.0)
    r = par.add_run(text)
    r.bold = bold; r.italic = italic
    if size: r.font.size = Pt(size)
    return par


def bullet(text):
    par = doc.add_paragraph(style="List Bullet")
    par.paragraph_format.line_spacing = 2.0
    par.add_run(text)
    return par


_numctr = [0]


def reset_num():
    """Reset penomoran daftar agar setiap daftar dimulai dari 1."""
    _numctr[0] = 0


def numbered(text):
    _numctr[0] += 1
    par = doc.add_paragraph()
    par.paragraph_format.line_spacing = 2.0
    par.paragraph_format.left_indent = Cm(1.0)
    par.paragraph_format.first_line_indent = Cm(-0.75)
    par.paragraph_format.space_after = Pt(2)
    par.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    par.add_run(f"{_numctr[0]}. {text}")
    return par


def bab(num, title):
    doc.add_page_break()
    h = doc.add_paragraph(style="Heading 1")
    h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    h.add_run(f"BAB {num}").bold = True
    h2 = doc.add_paragraph(style="Heading 1")
    h2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    h2.add_run(title).bold = True
    fig_no[num] = 0; tab_no[num] = 0


def sub(num, code, title):
    h = doc.add_paragraph(style="Heading 2")
    h.add_run(f"{code} {title}")


def subsub(num, code, title):
    h = doc.add_paragraph(style="Heading 3")
    h.add_run(f"{code} {title}")


def figure(bab_num, img, caption, max_w=15.0, max_h=20.0):
    """Sisipkan gambar + caption 'Gambar bab.n'."""
    path = os.path.join(IMG, img)
    if not os.path.exists(path):
        p(f"[gambar {img} belum tersedia]", align="center", indent=False, italic=True)
        return
    w, h = png_size(path)
    wcm = max_w
    hcm = wcm * h / w
    if hcm > max_h:
        hcm = max_h; wcm = hcm * w / h
    par = doc.add_paragraph(); par.alignment = WD_ALIGN_PARAGRAPH.CENTER
    par.paragraph_format.space_before = Pt(6)
    run = par.add_run()
    run.add_picture(path, width=Cm(wcm))
    fig_no[bab_num] += 1
    cap = doc.add_paragraph(); cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(8)
    cr = cap.add_run(f"Gambar {AR.get(bab_num, bab_num)}.{fig_no[bab_num]} {caption}")
    cr.font.size = Pt(11)
    return f"{AR.get(bab_num, bab_num)}.{fig_no[bab_num]}"


def table_caption(bab_num, caption):
    tab_no[bab_num] += 1
    cap = doc.add_paragraph(); cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_before = Pt(8)
    cr = cap.add_run(f"Tabel {AR.get(bab_num, bab_num)}.{tab_no[bab_num]} {caption}")
    cr.font.size = Pt(11); cr.bold = True


def make_table(headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = t.rows[0].cells
    for i, hh in enumerate(headers):
        hdr[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = hdr[i].paragraphs[0].add_run(hh)
        run.bold = True; run.font.size = Pt(11)
        _shade(hdr[i], "D9E1F2")
    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            cells[i].paragraphs[0].add_run(str(val)).font.size = Pt(11)
            cells[i].paragraphs[0].paragraph_format.line_spacing = 1.0
    if widths:
        for r_ in t.rows:
            for i, wdt in enumerate(widths):
                r_.cells[i].width = Cm(wdt)
    return t


def _shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)


def design_table(bab_num, judul, nama_tabel, pk, rows):
    table_caption(bab_num, f"Struktur Tabel {nama_tabel}")
    make_table(["No", "Nama Kolom", "Tipe Data", "Keterangan"],
               [[i + 1, c[0], c[1], c[2]] for i, c in enumerate(rows)],
               widths=[1.2, 4.2, 3.6, 6.0])
    p("", space_after=4, indent=False)


def cell_image(cell, path, width_cm=2.2):
    cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    cell.paragraphs[0].paragraph_format.line_spacing = 1.0
    if os.path.exists(path):
        cell.paragraphs[0].add_run().add_picture(path, width=Cm(width_cm))


def symbol_table(bab_num, caption, rows, sym_w=2.2):
    """Tabel simbol: kolom Simbol berisi GAMBAR simbol + penjelasan.
    rows = list of (nama_file_di_img/sym, keterangan)."""
    table_caption(bab_num, caption)
    t = doc.add_table(rows=1, cols=3)
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = t.rows[0].cells
    for i, h in enumerate(["No", "Simbol", "Keterangan"]):
        hdr[i].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = hdr[i].paragraphs[0].add_run(h)
        r.bold = True; r.font.size = Pt(11)
        _shade(hdr[i], "D9E1F2")
    for i, (img, ket) in enumerate(rows):
        cells = t.add_row().cells
        cells[0].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        cells[0].paragraphs[0].add_run(str(i + 1)).font.size = Pt(11)
        cell_image(cells[1], f"{IMG}/sym/{img}", sym_w)
        rp = cells[2].paragraphs[0]
        rp.add_run(ket).font.size = Pt(11)
        rp.paragraph_format.line_spacing = 1.0
    for row in t.rows:
        row.cells[0].width = Cm(1.2)
        row.cells[1].width = Cm(4.0)
        row.cells[2].width = Cm(9.0)
    p("", space_after=4, indent=False)


# ============================================================
# SAMPUL / HALAMAN JUDUL
# ============================================================
def center(text, bold=False, size=12, space=0, italic=False):
    par = doc.add_paragraph(); par.alignment = WD_ALIGN_PARAGRAPH.CENTER
    par.paragraph_format.space_after = Pt(space)
    par.paragraph_format.line_spacing = 1.5
    r = par.add_run(text); r.bold = bold; r.italic = italic; r.font.size = Pt(size)
    return par


# Struktur sampul mengikuti naskah contoh — hanya judul, nama, dan NIM diubah.
center("TUGAS AKHIR", bold=True, size=14, space=0)
center(""); center("")
center("RANCANG BANGUN SISTEM INFORMASI KEPENDUDUKAN BERBASIS WEBSITE "
       "STUDY KASUS DESA WARU-WARU", bold=True, size=14, space=0)
center(""); center(""); center("")
# Logo Politeknik Indotec Kendari (diambil dari naskah contoh)
_logo = "skripsi/img/logo-kampus.png"
if os.path.exists(_logo):
    par = doc.add_paragraph(); par.alignment = WD_ALIGN_PARAGRAPH.CENTER
    par.add_run().add_picture(_logo, width=Cm(4.5))
center(""); center(""); center(""); center("")
center("Oleh", size=12, space=0)
center("Titi Puspa", bold=True, size=12, space=0)
center("T123001", bold=True, size=12, space=0)
center(""); center("")
center("PROGRAM STUDI TEKNIK INFORMATIKA", bold=True, size=12, space=0)
center("POLITEKNIK INDOTEC KENDARI", bold=True, size=12, space=0)

# ============================================================
# FRONT MATTER (placeholder halaman administrasi)
# ============================================================
def fm_page(judul, body_lines, ttd=None):
    doc.add_page_break()
    center(judul, bold=True, size=14, space=18)
    for line in body_lines:
        p(line, indent=False, space_after=6)
    if ttd:
        center("", space=18)
        for col in ttd:
            for ln in col:
                center(ln, space=0)
            center("", space=18)


fm_page("HALAMAN PERSETUJUAN",
        ["Tugas Akhir dengan judul “Rancang Bangun Sistem Informasi Kependudukan "
         "Berbasis Website Study Kasus Desa Waru-Waru” yang disusun oleh Titi Puspa "
         "(NIM. T123001) telah diperiksa dan disetujui untuk diujikan.",
         "", "Kendari, .............................. 2026",
         "Menyetujui,",
         "Dosen Pembimbing I\t\t\tDosen Pembimbing II",
         "", "", "",
         "(......................................)\t\t(......................................)"])

fm_page("HALAMAN PENGESAHAN",
        ["Tugas Akhir ini telah dipertahankan di hadapan Tim Penguji "
         "Program Studi Teknik Informatika Politeknik Indotec Kendari dan dinyatakan "
         "diterima sebagai salah satu syarat memperoleh gelar Ahli Madya (A.Md.).",
         "", "Tim Penguji:",
         "1. Ketua\t: ......................................   (................)",
         "2. Anggota\t: ......................................   (................)",
         "3. Anggota\t: ......................................   (................)",
         "", "Mengetahui,", "Ketua Program Studi Teknik Informatika",
         "", "", "(......................................)"])

fm_page("SURAT PERNYATAAN KEASLIAN TUGAS AKHIR",
        ["Yang bertanda tangan di bawah ini:",
         "Nama\t\t: Titi Puspa",
         "NIM\t\t: T123001",
         "Program Studi\t: Teknik Informatika",
         "",
         "Menyatakan dengan sebenarnya bahwa Tugas Akhir yang berjudul “Rancang Bangun "
         "Sistem Informasi Kependudukan Berbasis Website Study Kasus Desa Waru-Waru” "
         "adalah hasil karya sendiri dan bukan merupakan jiplakan dari karya orang lain, "
         "kecuali bagian-bagian yang dirujuk sumbernya.",
         "", "", "Kendari, .............................. 2026",
         "Yang menyatakan,", "", "", "", "Titi Puspa"])

fm_page("MOTTO",
        ["“Tepe Asa Maroso – bersatu kita kuat.”",
         "",
         "“Pelayanan publik yang baik lahir dari data yang akurat, proses yang "
         "transparan, dan niat untuk memudahkan sesama.”"])

fm_page("HALAMAN PERSEMBAHAN",
        ["Tugas Akhir ini penulis persembahkan kepada kedua orang tua, keluarga, "
         "para dosen Program Studi Teknik Informatika Politeknik Indotec Kendari, serta "
         "Pemerintah dan masyarakat Desa Waru-Waru yang telah memberikan dukungan dalam "
         "penyelesaian penelitian ini."])

fm_page("KATA PENGANTAR",
        ["Puji syukur penulis panjatkan kepada Tuhan Yang Maha Esa atas rahmat-Nya "
         "sehingga Tugas Akhir berjudul “Rancang Bangun Sistem Informasi Kependudukan "
         "Berbasis Website Study Kasus Desa Waru-Waru” dapat diselesaikan dengan baik.",
         "Tugas Akhir ini disusun sebagai salah satu syarat menyelesaikan Program "
         "Diploma Tiga (D3) pada Program Studi Teknik Informatika Politeknik Indotec "
         "Kendari. Penulis menyadari bahwa penyusunan ini tidak lepas dari bantuan "
         "berbagai pihak. Oleh karena itu, penulis mengucapkan terima kasih kepada para "
         "dosen pembimbing, pihak Politeknik Indotec Kendari, serta Pemerintah Desa "
         "Waru-Waru atas data dan kesempatan penelitian yang diberikan.",
         "Penulis menyadari bahwa Tugas Akhir ini masih memiliki kekurangan. Oleh "
         "karena itu, kritik dan saran yang membangun sangat penulis harapkan.",
         "", "Kendari, .............................. 2026", "Penulis"])

# ABSTRAK
doc.add_page_break()
center("ABSTRAK", bold=True, size=14, space=12)
p("Titi Puspa. 2026. Rancang Bangun Sistem Informasi Kependudukan Berbasis Website "
  "Study Kasus Desa Waru-Waru. Program Studi Teknik Informatika, Politeknik Indotec "
  "Kendari.", indent=False, space_after=10)
p("Pelayanan administrasi kependudukan merupakan salah satu tugas pokok pemerintah desa. "
  "Desa Waru-Waru yang terletak di kawasan kepulauan Kecamatan Bungku Selatan, Kabupaten "
  "Morowali, Provinsi Sulawesi Tengah masih mengelola data penduduk, pelayanan surat, dan "
  "penyebaran informasi secara manual. Kondisi ini menyebabkan pendataan penduduk kurang "
  "akurat, pelayanan surat berjalan lambat, antrian menumpuk, serta informasi desa tidak "
  "tersampaikan secara luas kepada masyarakat.")
p("Penelitian ini bertujuan merancang dan membangun Sistem Informasi Kependudukan (SIPENDUK) "
  "berbasis website yang mampu mengelola data penduduk, kartu keluarga, wilayah (dusun/RW/RT), "
  "jenis dan permohonan surat, laporan perubahan data, antrian pelayanan, bantuan sosial, "
  "berita, pengumuman, serta statistik kependudukan, dengan hak akses bertingkat (admin, "
  "operator, kepala dusun, dan warga).")
p("Penelitian ini menggunakan metode pendekatan terstruktur dengan tahapan pengumpulan data, "
  "perancangan (diagram konteks, DFD, ERD, flowchart, dan perancangan tabel), implementasi "
  "menggunakan Next.js 16, TypeScript, Supabase (PostgreSQL), dan Tailwind CSS, serta "
  "pengujian Black-Box. Hasil penelitian berupa sistem informasi kependudukan berbasis web "
  "yang memudahkan perangkat desa mengelola data dan layanan, mempercepat pelayanan surat "
  "kepada warga, serta menyajikan informasi desa secara transparan dan dapat diakses dari "
  "mana saja.")
p("Kata kunci: Sistem Informasi Kependudukan, Desa Waru-Waru, Pendekatan Terstruktur, "
  "Next.js, Supabase.", indent=False, space_after=0)

# DAFTAR ISI (field otomatis Word)
doc.add_page_break()
center("DAFTAR ISI", bold=True, size=14, space=12)
_toc_p = doc.add_paragraph()
run = _toc_p.add_run()
fld1 = OxmlElement("w:fldChar"); fld1.set(qn("w:fldCharType"), "begin")
instr = OxmlElement("w:instrText"); instr.set(qn("xml:space"), "preserve")
instr.text = 'TOC \\o "1-3" \\h \\z \\u'
fld2 = OxmlElement("w:fldChar"); fld2.set(qn("w:fldCharType"), "separate")
t_run = OxmlElement("w:t"); t_run.text = "Klik kanan di sini lalu pilih 'Update Field' untuk memuat daftar isi otomatis."
fld3 = OxmlElement("w:fldChar"); fld3.set(qn("w:fldCharType"), "end")
run._r.append(fld1); run._r.append(instr); run._r.append(fld2); run._r.append(t_run); run._r.append(fld3)

print("Front matter selesai. Lanjut BAB...")
exec(open("skripsi/_content_bab.py", encoding="utf-8").read())


def force_tnr(document):
    """Paksa SELURUH run (judul, isi, tabel, caption, sampul) ke Times New Roman,
    mengabaikan font tema bawaan Word agar konsisten."""
    def fix(run):
        run.font.name = "Times New Roman"
        rpr = run._element.get_or_add_rPr()
        rf = rpr.get_or_add_rFonts()
        for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
            rf.set(qn(a), "Times New Roman")

    for par in document.paragraphs:
        for r in par.runs:
            fix(r)
    for tbl in document.tables:
        for row in tbl.rows:
            for cell in row.cells:
                for par in cell.paragraphs:
                    for r in par.runs:
                        fix(r)


force_tnr(doc)

try:
    doc.save(OUTFILE)
    print("TERSIMPAN:", OUTFILE)
except PermissionError:
    alt = OUTFILE.replace(".docx", " (REVISI).docx")
    doc.save(alt)
    print("! File utama terkunci (terbuka di Word). TERSIMPAN sebagai:", alt)
    print("  Tutup Word lalu hapus file lama / ganti nama file REVISI.")
