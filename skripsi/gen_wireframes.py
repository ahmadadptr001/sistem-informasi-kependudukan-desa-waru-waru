# -*- coding: utf-8 -*-
"""Generator wireframe (low-fidelity) rancangan antarmuka SIPENDUK.
Output: skripsi/img/wf-*.png
"""
import os
import matplotlib
matplotlib.use("Agg")
from matplotlib import font_manager as fm
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyBboxPatch

for fp in [r"C:\Windows\Fonts\times.ttf", r"C:\Windows\Fonts\timesbd.ttf",
           r"C:\Windows\Fonts\timesi.ttf", r"C:\Windows\Fonts\timesbi.ttf"]:
    if os.path.exists(fp):
        fm.fontManager.addfont(fp)
plt.rcParams.update({"font.family": "Times New Roman", "axes.unicode_minus": False})
OUT = "skripsi/img"
G = "#d7dbe0"; GD = "#9aa3ad"; LINE = "#b8bec6"; INK = "#3a3f46"; ACC = "#7f8a99"


def canvas(w=11, h=7.5):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, 100); ax.set_ylim(0, 100); ax.axis("off")
    ax.add_patch(Rectangle((0, 0), 100, 100, fc="white", ec="#333", lw=1.5))
    return fig, ax


def box(ax, x, y, w, h, fc=G, ec=GD, lw=1.0, r=False):
    if r:
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.01,rounding_size=1.2", fc=fc, ec=ec, lw=lw))
    else:
        ax.add_patch(Rectangle((x, y), w, h, fc=fc, ec=ec, lw=lw))


def label(ax, x, y, t, fs=8.5, c=INK, w="normal", ha="left"):
    ax.text(x, y, t, fontsize=fs, color=c, fontweight=w, ha=ha, va="center")


def lines(ax, x, y, w, n=3, gap=2.4, color=LINE):
    for i in range(n):
        ax.plot([x, x + w * (0.9 if i == n - 1 else 1)], [y - i * gap, y - i * gap], color=color, lw=2)


def imgbox(ax, x, y, w, h, txt="gambar"):
    box(ax, x, y, w, h, fc="#eceff3", ec=GD)
    ax.plot([x, x + w], [y, y + h], color=GD, lw=0.8)
    ax.plot([x, x + w], [y + h, y], color=GD, lw=0.8)
    label(ax, x + w / 2, y + h / 2, txt, fs=7.5, c=ACC, ha="center")


def btn(ax, x, y, w, h, t, fc="#5b6furl".replace("furl", "672"), tc="white"):
    box(ax, x, y, w, h, fc="#5b6672", ec="#444", r=True)
    label(ax, x + w / 2, y + h / 2, t, fs=7.5, c="white", ha="center", w="bold")


def title(ax, t):
    ax.text(50, 104, t, ha="center", fontsize=11, fontweight="bold")


def save(fig, name):
    fig.savefig(f"{OUT}/{name}", dpi=155, bbox_inches="tight", facecolor="white")
    plt.close(fig); print("OK", name)


# 1. Beranda publik
def wf_beranda():
    fig, ax = canvas(); title(ax, "Wireframe Halaman Beranda (Publik)")
    box(ax, 2, 92, 96, 6, fc="#eef1f4")           # top bar
    box(ax, 4, 93.5, 3, 3, fc=GD); label(ax, 9, 95, "Logo / Nama Desa", w="bold")
    for i, t in enumerate(["Beranda", "Profil", "Berita", "Statistik", "Antrian"]):
        label(ax, 52 + i * 8.5, 95, t, fs=7)
    btn(ax, 90, 93.2, 7, 3.5, "Masuk")
    imgbox(ax, 2, 66, 96, 24, "Hero – foto desa + judul + tombol")  # hero
    for i in range(4):                              # stat cards
        box(ax, 3 + i * 24, 57, 22, 7, fc="#f0f2f5", r=True)
        label(ax, 14 + i * 24, 60.5, ["Penduduk", "Kartu Keluarga", "Laki-laki", "Perempuan"][i], fs=7, ha="center")
    label(ax, 50, 52, "Layanan Masyarakat", w="bold", ha="center")
    for i in range(3):
        for j in range(2):
            box(ax, 6 + i * 31, 36 - j * 8, 28, 6.5, fc="#f0f2f5", r=True)
    label(ax, 50, 26, "Berita Terkini", w="bold", ha="center")
    for i in range(4):                              # berita cards
        box(ax, 3 + i * 24, 9, 22, 14, fc="#f4f6f8")
        imgbox(ax, 4 + i * 24, 17, 20, 5, "")
        lines(ax, 5 + i * 24, 14.5, 18, 3)
    save(fig, "wf-beranda.png")


# 2. Login
def wf_login():
    fig, ax = canvas(10, 6.5); title(ax, "Wireframe Halaman Login")
    imgbox(ax, 2, 4, 46, 92, "Panel foto desa")
    box(ax, 56, 30, 38, 40, fc="#f4f6f8", r=True)
    label(ax, 75, 64, "Masuk ke SIPENDUK", w="bold", ha="center")
    label(ax, 60, 56, "Email"); box(ax, 60, 49, 30, 5, fc="white")
    label(ax, 60, 44, "Password"); box(ax, 60, 37, 30, 5, fc="white")
    btn(ax, 60, 31, 30, 5, "Masuk")
    save(fig, "wf-login.png")


def _shell(ax, judul):
    box(ax, 2, 2, 20, 96, fc="#3f4a5a")            # sidebar
    box(ax, 4, 92, 4, 4, fc="#8a93a0")
    label(ax, 13, 94, "SIPENDUK", c="white", fs=8, ha="center", w="bold")
    for i in range(9):
        box(ax, 4, 84 - i * 7, 16, 4.5, fc="#4b5666", ec="#4b5666")
        ax.plot([6, 7.5], [86.2 - i * 7, 86.2 - i * 7], color="#aab2bd", lw=2)
        ax.plot([9, 17], [86.2 - i * 7, 86.2 - i * 7], color="#aab2bd", lw=2)
    box(ax, 22, 92, 76, 6, fc="#eef1f4")           # topbar
    label(ax, 25, 95, judul, w="bold")
    box(ax, 90, 93, 6, 4, fc=GD, r=True)           # avatar


# 3. Dashboard
def wf_dashboard():
    fig, ax = canvas(12, 7.5); title(ax, "Wireframe Dashboard (Admin)")
    _shell(ax, "Dashboard Admin")
    for i in range(4):
        box(ax, 24 + i * 18.5, 80, 17, 8, fc="#f0f2f5", r=True)
        label(ax, 26 + i * 18.5, 85, ["Total Penduduk", "Kartu Keluarga", "Surat Menunggu", "Surat Disetujui"][i], fs=6.5)
        label(ax, 26 + i * 18.5, 82, "00", fs=12, w="bold")
    box(ax, 24, 40, 36, 36, fc="#f7f8fa"); label(ax, 26, 73, "Permohonan Surat Terbaru", fs=7.5, w="bold")
    lines(ax, 26, 68, 32, 6, gap=4)
    box(ax, 62, 40, 36, 36, fc="#f7f8fa"); label(ax, 64, 73, "Laporan Perubahan Terbaru", fs=7.5, w="bold")
    lines(ax, 64, 68, 32, 6, gap=4)
    save(fig, "wf-dashboard.png")


# 4. Form input
def wf_form():
    fig, ax = canvas(12, 7.5); title(ax, "Wireframe Form Input Data (Tambah Penduduk)")
    _shell(ax, "Tambah Penduduk")
    box(ax, 24, 8, 74, 80, fc="#f7f8fa")
    fields = ["NIK", "No. KK", "Nama Lengkap", "Tempat Lahir", "Tanggal Lahir",
              "Jenis Kelamin", "Agama", "Pekerjaan", "Dusun", "Alamat"]
    for i, f in enumerate(fields):
        col = i % 2; row = i // 2
        x = 27 + col * 36; y = 80 - row * 12
        label(ax, x, y, f, fs=7); box(ax, x, y - 5, 32, 4, fc="white")
    btn(ax, 27, 12, 14, 5, "Simpan"); btn(ax, 43, 12, 12, 5, "Batal")
    save(fig, "wf-form.png")


# 5. Tabel data
def wf_tabel():
    fig, ax = canvas(12, 7.5); title(ax, "Wireframe Halaman Data (Daftar + Aksi)")
    _shell(ax, "Data Penduduk")
    box(ax, 24, 80, 50, 5, fc="white"); label(ax, 26, 82.5, "Cari…", fs=7, c=ACC)
    btn(ax, 86, 80, 12, 5, "+ Tambah")
    box(ax, 24, 70, 74, 8, fc="#e7ebf0")           # header tabel
    for c, t in enumerate(["NIK", "Nama", "L/P", "Dusun", "Aksi"]):
        label(ax, 27 + c * 15, 74, t, fs=7, w="bold")
    for r in range(6):
        box(ax, 24, 62 - r * 8, 74, 8, fc="white")
        for c in range(4):
            ax.plot([27 + c * 15, 38 + c * 15], [66 - r * 8, 66 - r * 8], color=LINE, lw=2)
        box(ax, 87, 64 - r * 8, 3.5, 3.5, fc=G); box(ax, 92, 64 - r * 8, 3.5, 3.5, fc=G)
    save(fig, "wf-tabel.png")


# 6. Detail berita
def wf_detail():
    fig, ax = canvas(10, 7.5); title(ax, "Wireframe Halaman Detail Berita")
    box(ax, 2, 92, 96, 6, fc="#eef1f4"); label(ax, 5, 95, "Logo / Navigasi", w="bold")
    label(ax, 20, 86, "‹ Kembali ke Berita", fs=7, c=ACC)
    box(ax, 20, 80, 12, 3.5, fc=G, r=True); label(ax, 26, 81.7, "Kategori", fs=6.5, ha="center")
    label(ax, 20, 75, "Judul Berita", fs=12, w="bold")
    label(ax, 20, 71, "tanggal • jumlah dilihat", fs=7, c=ACC)
    imgbox(ax, 20, 48, 60, 20, "Gambar sampul berita")
    lines(ax, 20, 44, 60, 10, gap=3)
    lines(ax, 20, 12, 60, 4, gap=3)
    save(fig, "wf-detail.png")


if __name__ == "__main__":
    wf_beranda(); wf_login(); wf_dashboard(); wf_form(); wf_tabel(); wf_detail()
    print("Selesai wireframe.")
