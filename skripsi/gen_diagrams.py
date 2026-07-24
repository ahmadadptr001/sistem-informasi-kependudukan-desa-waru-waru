# -*- coding: utf-8 -*-
"""Generator diagram TA (rapi, font Times New Roman).
Diagram Konteks, DFD Level 1, ERD, Flowchart Login, Flowchart Surat.
Output: skripsi/img/*.png
"""
import os
import matplotlib
matplotlib.use("Agg")
from matplotlib import font_manager as fm
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle, Ellipse, FancyArrowPatch, Polygon

# --- Daftarkan Times New Roman ---
for fp in [r"C:\Windows\Fonts\times.ttf", r"C:\Windows\Fonts\timesbd.ttf",
           r"C:\Windows\Fonts\timesi.ttf", r"C:\Windows\Fonts\timesbi.ttf"]:
    if os.path.exists(fp):
        fm.fontManager.addfont(fp)
plt.rcParams["font.family"] = "Times New Roman"
plt.rcParams["axes.unicode_minus"] = False

OUT = "skripsi/img"
INK = "#1a1a1a"
BLUE = "#1f3a93"; BLUEF = "#e8eefc"
GREEN = "#1e6b3a"; GREENF = "#e7f4ec"
AMBER = "#9c6a12"; AMBERF = "#fbf2dd"


def new_ax(w, h, xlim=100, ylim=100):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, xlim); ax.set_ylim(0, ylim); ax.axis("off")
    return fig, ax


def save(fig, name):
    fig.savefig(f"{OUT}/{name}", dpi=170, bbox_inches="tight",
                facecolor="white", pad_inches=0.15)
    plt.close(fig); print("OK", name)


def rrect(ax, cx, cy, w, h, text, fc=BLUEF, ec=BLUE, fs=11, bold=True):
    ax.add_patch(FancyBboxPatch((cx - w / 2, cy - h / 2), w, h,
                 boxstyle="round,pad=0.02,rounding_size=2", fc=fc, ec=ec, lw=1.5))
    ax.text(cx, cy, text, ha="center", va="center", fontsize=fs,
            fontweight="bold" if bold else "normal", color=INK)


def rect(ax, cx, cy, w, h, text, fc="white", ec=INK, fs=11, bold=True):
    ax.add_patch(Rectangle((cx - w / 2, cy - h / 2), w, h, fc=fc, ec=ec, lw=1.5))
    ax.text(cx, cy, text, ha="center", va="center", fontsize=fs,
            fontweight="bold" if bold else "normal", color=INK)


def store(ax, cx, cy, w, h, code, name, fs=10):
    x0, y0 = cx - w / 2, cy - h / 2
    ax.add_patch(Rectangle((x0, y0), w, h, fc=AMBERF, ec=AMBER, lw=1.4))
    ax.plot([x0 + 7, x0 + 7], [y0, y0 + h], color=AMBER, lw=1.4)
    ax.text(x0 + 3.5, cy, code, ha="center", va="center", fontsize=fs, fontweight="bold", color=INK)
    ax.text(x0 + 7 + (w - 7) / 2, cy, name, ha="center", va="center", fontsize=fs, color=INK)


def flabel(ax, x, y, t, fs=9.5):
    ax.text(x, y, t, ha="center", va="center", fontsize=fs, color=INK,
            bbox=dict(boxstyle="round,pad=0.18", fc="white", ec="none"))


def arrow(ax, p1, p2, color=INK, style="-|>", lw=1.2):
    ax.add_patch(FancyArrowPatch(p1, p2, arrowstyle=style, mutation_scale=13,
                 lw=lw, color=color, shrinkA=1, shrinkB=1))


def title(ax, t, y=100):
    ax.text(50, y, t, ha="center", fontsize=12.5, fontweight="bold", color=INK)


# ============================================================
# 1. DIAGRAM KONTEKS  (garis dua-arah, label tunggal, rapi)
# ============================================================
def diagram_konteks():
    fig, ax = new_ax(12.5, 8.6)
    title(ax, "Diagram Konteks Sistem Informasi Kependudukan Desa Waru-Waru", 99)
    rrect(ax, 50, 50, 30, 16, "0\nSistem Informasi\nKependudukan\nDesa Waru-Waru", fs=12)
    ents = {
        "Admin / Operator": (16, 84),
        "Kepala Dusun": (16, 16),
        "Warga": (84, 84),
        "Pengunjung\n(Publik)": (84, 16),
    }
    for name, (x, y) in ents.items():
        rect(ax, x, y, 24, 10, name, fs=11)
    # garis dua arah entitas <-> sistem + satu label tunggal di tengah
    flows = {
        (16, 84): ((36, 57), "data master, layanan,\nberita & pengumuman"),
        (16, 16): ((36, 43), "data & verifikasi\npenduduk dusun"),
        (84, 84): ((64, 57), "permohonan surat,\nlaporan, antrian"),
        (84, 16): ((64, 43), "berita, pengumuman,\nstatistik publik"),
    }
    for (ex, ey), ((sx, sy), lab) in flows.items():
        # titik tepi entitas
        eax = ex + (12 if ex < 50 else -12)
        eay = ey + (-5 if ey > 50 else 5)
        ax.add_patch(FancyArrowPatch((eax, eay), (sx, sy), arrowstyle="<|-|>",
                     mutation_scale=13, lw=1.3, color=INK, shrinkA=2, shrinkB=2))
        flabel(ax, (eax + sx) / 2, (eay + sy) / 2, lab, fs=9.5)
    save(fig, "diagram-konteks.png")


# ============================================================
# 2. DFD LEVEL 1  (berlapis: entitas | proses | data store)
# ============================================================
def dfd_level1():
    fig, ax = new_ax(13.5, 9.2)
    title(ax, "DFD Level 1 Sistem Informasi Kependudukan Desa Waru-Waru", 99)
    EX, PX, DX = 11, 45, 82
    EW, PW, DW = 17, 22, 30
    # proses (baris)
    P = {
        1: (88, "1\nAutentikasi\n& Akun"),
        2: (74, "2\nPengelolaan Data\nKependudukan"),
        3: (60, "3\nLayanan\nSurat"),
        4: (46, "4\nLaporan\nPerubahan"),
        5: (33, "5\nAntrian\nPelayanan"),
        6: (20, "6\nInformasi\nPublik"),
        7: (8, "7\nPelaporan\n& Cetak"),
    }
    for n, (y, t) in P.items():
        rrect(ax, PX, y, PW, 11, t, fc=GREENF, ec=GREEN, fs=10)
    # data store (sebaris dgn proses)
    D = {
        1: (88, "D1", "profiles"),
        2: (74, "D2", "penduduk, KK, wilayah"),
        3: (60, "D3", "jenis & permohonan surat"),
        4: (46, "D4", "laporan_perubahan"),
        5: (33, "D5", "antrian"),
        6: (20, "D6", "berita & pengumuman"),
        7: (8, "D7", "bansos, notifikasi, log"),
    }
    for n, (y, c, nm) in D.items():
        store(ax, DX, y, DW, 7, c, nm, fs=9)
    # entitas
    E = {"Admin /\nOperator": 80, "Kepala\nDusun": 60, "Warga": 38, "Pengunjung": 14}
    ey = {}
    for nm, y in E.items():
        rect(ax, EX, y, EW, 8, nm, fs=10)
        ey[nm] = y

    def ent_to_p(nm, pn, lab):
        y = ey[nm]; py = P[pn][0]
        arrow(ax, (EX + EW / 2, y), (PX - PW / 2, py))
        flabel(ax, (EX + EW / 2 + PX - PW / 2) / 2, (y + py) / 2 + 1.4, lab, fs=8.8)

    def p_to_store(pn):
        py = P[pn][0]
        arrow(ax, (PX + PW / 2, py), (DX - DW / 2, py))

    ent_to_p("Admin /\nOperator", 1, "login")
    ent_to_p("Admin /\nOperator", 2, "kelola data")
    ent_to_p("Kepala\nDusun", 2, "data dusun")
    ent_to_p("Warga", 3, "ajukan surat")
    ent_to_p("Warga", 4, "lapor")
    ent_to_p("Warga", 5, "antrian")
    ent_to_p("Pengunjung", 6, "akses info")
    # Admin/Operator -> P7 (Pelaporan & Cetak) via rute ortogonal di margin kiri
    ax.add_patch(FancyArrowPatch((EX - EW / 2, 80), (1.5, 80), arrowstyle="-",
                 lw=1.2, color=INK))
    ax.add_patch(FancyArrowPatch((1.5, 80), (1.5, 8), arrowstyle="-",
                 lw=1.2, color=INK))
    arrow(ax, (1.5, 20), (PX - PW / 2, 20))   # cabang ke P6 (Informasi Publik)
    flabel(ax, 22, 21.6, "kelola berita", fs=8.8)
    arrow(ax, (1.5, 8), (PX - PW / 2, 8))      # ke P7 (Pelaporan & Cetak)
    flabel(ax, 22, 9.6, "cetak laporan", fs=8.8)
    for n in P:
        p_to_store(n)
    save(fig, "dfd-level1.png")


# ============================================================
# 3. ERD  (anchor manual, garis bersih + kardinalitas)
# ============================================================
def erd():
    fig, ax = new_ax(13.5, 9.2)
    title(ax, "Entity Relationship Diagram (ERD) Sistem", 99)
    ENT = {}

    def entity(key, cx, cy, name, attrs):
        w = 19; h = 5.5 + 3.0 * len(attrs)
        x0, y0 = cx - w / 2, cy - h / 2
        ax.add_patch(Rectangle((x0, y0), w, h, fc="#f5f7fc", ec=BLUE, lw=1.4))
        ax.add_patch(Rectangle((x0, y0 + h - 5, ), w, 5, fc=BLUE, ec=BLUE))
        ax.text(cx, y0 + h - 2.5, name, ha="center", va="center", color="white", fontsize=10, fontweight="bold")
        for i, a in enumerate(attrs):
            ax.text(x0 + 1.6, y0 + h - 7.6 - i * 3.0, a, ha="left", va="center", fontsize=8.3, color=INK)
        ENT[key] = (cx, cy, w, h)

    def edge(k, side):
        cx, cy, w, h = ENT[k]
        return {"L": (cx - w / 2, cy), "R": (cx + w / 2, cy),
                "T": (cx, cy + h / 2), "B": (cx, cy - h / 2)}[side]

    def rel(k1, s1, k2, s2, c1="1", c2="N"):
        p1 = edge(k1, s1); p2 = edge(k2, s2)
        ax.add_patch(FancyArrowPatch(p1, p2, arrowstyle="-", lw=1.2, color="#555", shrinkA=0, shrinkB=0))
        ax.text(p1[0] + (p2[0] - p1[0]) * 0.16, p1[1] + (p2[1] - p1[1]) * 0.16, c1,
                fontsize=9, color="#b03a2e", fontweight="bold",
                bbox=dict(boxstyle="round,pad=0.1", fc="white", ec="none"))
        ax.text(p1[0] + (p2[0] - p1[0]) * 0.84, p1[1] + (p2[1] - p1[1]) * 0.84, c2,
                fontsize=9, color="#b03a2e", fontweight="bold",
                bbox=dict(boxstyle="round,pad=0.1", fc="white", ec="none"))

    entity("dusun", 18, 84, "dusun", ["PK id", "nama_dusun"])
    entity("kk", 18, 57, "kartu_keluarga", ["PK no_kk", "FK dusun_id", "FK kepala_kk"])
    entity("bansos", 18, 28, "bantuan_sosial", ["PK id", "FK penduduk_id", "program"])
    entity("penduduk", 50, 57, "penduduk", ["PK id", "nik", "FK no_kk", "FK dusun_id"])
    entity("profiles", 50, 26, "profiles", ["PK id", "FK penduduk_id", "role"])
    entity("jenis", 82, 86, "jenis_surat", ["PK id", "nama_surat", "kode"])
    entity("permohonan", 82, 60, "permohonan_surat", ["PK id", "FK penduduk_id", "FK jenis_id"])
    entity("laporan", 82, 33, "laporan_perubahan", ["PK id", "FK penduduk_id", "jenis"])
    entity("berita", 50, 8, "berita", ["PK id", "slug", "FK penulis_id"])

    rel("dusun", "B", "kk", "T")
    rel("dusun", "R", "penduduk", "L")
    rel("kk", "R", "penduduk", "L")
    rel("penduduk", "B", "profiles", "T", "1", "1")
    rel("penduduk", "R", "permohonan", "L")
    rel("jenis", "B", "permohonan", "T")
    rel("penduduk", "R", "laporan", "L")
    rel("penduduk", "L", "bansos", "R")
    rel("profiles", "B", "berita", "T", "1", "N")
    save(fig, "erd.png")


# ============================================================
# 4. FLOWCHART  (orthogonal, label Ya/Tidak ber-bbox)
# ============================================================
def term(ax, x, y, t, w=24, h=6):
    ax.add_patch(FancyBboxPatch((x - w / 2, y - h / 2), w, h, boxstyle="round,pad=0.02,rounding_size=3",
                 fc=BLUEF, ec=BLUE, lw=1.4))
    ax.text(x, y, t, ha="center", va="center", fontsize=10.5, fontweight="bold", color=INK)


def proc(ax, x, y, t, w=30, h=7):
    ax.add_patch(Rectangle((x - w / 2, y - h / 2), w, h, fc="white", ec=INK, lw=1.4))
    ax.text(x, y, t, ha="center", va="center", fontsize=10, color=INK)


def io(ax, x, y, t, w=30, h=7, sk=4):
    ax.add_patch(Polygon([(x - w / 2 + sk, y - h / 2), (x + w / 2 + sk, y - h / 2),
                          (x + w / 2 - sk, y + h / 2), (x - w / 2 - sk, y + h / 2)],
                 closed=True, fc=GREENF, ec=GREEN, lw=1.4))
    ax.text(x, y, t, ha="center", va="center", fontsize=10, color=INK)


def dec(ax, x, y, t, w=34, h=13):
    ax.add_patch(Polygon([(x, y + h / 2), (x + w / 2, y), (x, y - h / 2), (x - w / 2, y)],
                 closed=True, fc=AMBERF, ec=AMBER, lw=1.4))
    ax.text(x, y, t, ha="center", va="center", fontsize=9.5, color=INK)


def varrow(ax, x, y1, y2):
    arrow(ax, (x, y1), (x, y2))


def yn(ax, x, y, t):
    ax.text(x, y, t, ha="center", va="center", fontsize=9, color=INK,
            bbox=dict(boxstyle="round,pad=0.16", fc="white", ec="none"))


def flowchart_login():
    fig, ax = new_ax(7.5, 11.5, xlim=70, ylim=108)
    ax.text(35, 106, "Flowchart Login dan Hak Akses", ha="center", fontsize=12.5, fontweight="bold", color=INK)
    term(ax, 35, 99, "Mulai")
    io(ax, 35, 88, "Input email\n& password")
    proc(ax, 35, 76, "Verifikasi ke\nSupabase Auth")
    dec(ax, 35, 61, "Valid?")
    proc(ax, 60, 76, "Tampilkan\npesan salah", w=18, h=8)
    dec(ax, 35, 42, "Peran =\nwarga?")
    proc(ax, 13, 27, "Dashboard\nAdmin/Operator\n/Kadus", w=22, h=9)
    proc(ax, 57, 27, "Dashboard\nWarga", w=20, h=9)
    term(ax, 35, 10, "Selesai")
    varrow(ax, 35, 96, 91.5)
    varrow(ax, 35, 84.5, 79.5)
    varrow(ax, 35, 72.5, 67.5)
    # valid? tidak -> pesan -> balik ke input
    arrow(ax, (43, 61), (60, 72))
    yn(ax, 52, 68, "Tidak")
    arrow(ax, (60, 80), (60, 88)); arrow(ax, (60, 88), (50, 88))
    # valid? ya -> peran?
    varrow(ax, 35, 54.5, 48.5); yn(ax, 38, 51, "Ya")
    # peran ya -> warga ; tidak -> admin
    arrow(ax, (43, 42), (57, 42)); arrow(ax, (57, 42), (57, 31.5)); yn(ax, 50, 44.5, "Ya")
    arrow(ax, (27, 42), (13, 42)); arrow(ax, (13, 42), (13, 31.5)); yn(ax, 20, 44.5, "Tidak")
    # ke selesai
    arrow(ax, (13, 22.5), (13, 10)); arrow(ax, (13, 10), (23, 10))
    arrow(ax, (57, 22.5), (57, 10)); arrow(ax, (57, 10), (47, 10))
    save(fig, "flowchart-login.png")


def flowchart_surat():
    fig, ax = new_ax(7.5, 12, xlim=70, ylim=112)
    ax.text(35, 110, "Flowchart Pengajuan Surat", ha="center", fontsize=12.5, fontweight="bold", color=INK)
    term(ax, 35, 103, "Mulai")
    proc(ax, 35, 93, "Warga login &\npilih jenis surat")
    io(ax, 35, 82, "Isi data &\ntujuan surat")
    proc(ax, 35, 71, "Simpan permohonan\n(status: menunggu)")
    proc(ax, 35, 59, "Operator verifikasi\npermohonan")
    dec(ax, 35, 45, "Disetujui?")
    proc(ax, 60, 45, "Status: ditolak\n+ notifikasi", w=18, h=9)
    proc(ax, 35, 30, "Status: disetujui,\nterbitkan surat")
    io(ax, 35, 19, "Cetak surat\nber-kop desa")
    term(ax, 35, 9, "Selesai")
    for y1, y2 in [(100, 96.5), (89.5, 85.5), (78.5, 74.5), (67.5, 62.5), (55.5, 51.5)]:
        varrow(ax, 35, y1, y2)
    arrow(ax, (43, 45), (51, 45)); yn(ax, 47, 47.5, "Tidak")
    varrow(ax, 35, 38.5, 33.5); yn(ax, 38, 36, "Ya")
    varrow(ax, 35, 26.5, 22.5)
    varrow(ax, 35, 15.5, 12)
    save(fig, "flowchart-surat.png")


if __name__ == "__main__":
    diagram_konteks(); dfd_level1(); erd(); flowchart_login(); flowchart_surat()
    print("Selesai membuat diagram.")
