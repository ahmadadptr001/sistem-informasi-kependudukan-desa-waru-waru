# -*- coding: utf-8 -*-
"""Membuat gambar SIMBOL (untuk tabel simbol pada BAB II) — gaya sama persis
dengan diagram yang dipakai proyek. Output: skripsi/img/sym/*.png
"""
import os
import matplotlib
matplotlib.use("Agg")
from matplotlib import font_manager as fm
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle, Ellipse, FancyArrowPatch, Polygon

for fp in [r"C:\Windows\Fonts\times.ttf", r"C:\Windows\Fonts\timesbd.ttf"]:
    if os.path.exists(fp):
        fm.fontManager.addfont(fp)
plt.rcParams["font.family"] = "Times New Roman"

OUT = "skripsi/img/sym"
os.makedirs(OUT, exist_ok=True)
INK = "#1a1a1a"
BLUE, BLUEF = "#1f3a93", "#e8eefc"
GREEN, GREENF = "#1e6b3a", "#e7f4ec"
AMBER, AMBERF = "#9c6a12", "#fbf2dd"


def canvas():
    fig, ax = plt.subplots(figsize=(2.4, 1.3))
    ax.set_xlim(0, 100); ax.set_ylim(0, 100); ax.axis("off")
    return fig, ax


def save(fig, name):
    fig.savefig(f"{OUT}/{name}", dpi=200, bbox_inches="tight",
                facecolor="white", pad_inches=0.06)
    plt.close(fig); print("OK", name)


def sym_terminator():
    fig, ax = canvas()
    ax.add_patch(FancyBboxPatch((12, 28), 76, 44, boxstyle="round,pad=0,rounding_size=20",
                 fc=BLUEF, ec=BLUE, lw=2))
    save(fig, "terminator.png")


def sym_process():
    fig, ax = canvas()
    ax.add_patch(Rectangle((12, 28), 76, 44, fc="white", ec=INK, lw=2))
    save(fig, "process.png")


def sym_io():
    fig, ax = canvas()
    ax.add_patch(Polygon([(22, 28), (92, 28), (78, 72), (8, 72)], closed=True,
                 fc=GREENF, ec=GREEN, lw=2))
    save(fig, "io.png")


def sym_decision():
    fig, ax = canvas()
    ax.add_patch(Polygon([(50, 80), (90, 50), (50, 20), (10, 50)], closed=True,
                 fc=AMBERF, ec=AMBER, lw=2))
    save(fig, "decision.png")


def sym_flowline():
    fig, ax = canvas()
    ax.add_patch(FancyArrowPatch((12, 50), (88, 50), arrowstyle="-|>",
                 mutation_scale=26, lw=2.4, color=INK))
    save(fig, "flowline.png")


def sym_entity():
    fig, ax = canvas()
    ax.add_patch(Rectangle((12, 26), 76, 48, fc="white", ec=INK, lw=2))
    save(fig, "entity.png")


def sym_proc_blue():
    fig, ax = canvas()
    ax.add_patch(FancyBboxPatch((14, 26), 72, 48, boxstyle="round,pad=0,rounding_size=8",
                 fc=BLUEF, ec=BLUE, lw=2))
    save(fig, "proc-blue.png")


def sym_proc_green():
    fig, ax = canvas()
    ax.add_patch(FancyBboxPatch((14, 26), 72, 48, boxstyle="round,pad=0,rounding_size=8",
                 fc=GREENF, ec=GREEN, lw=2))
    save(fig, "proc-green.png")


def sym_datastore():
    fig, ax = canvas()
    ax.add_patch(Rectangle((10, 30), 80, 40, fc=AMBERF, ec=AMBER, lw=2))
    ax.plot([24, 24], [30, 70], color=AMBER, lw=2)
    save(fig, "datastore.png")


def sym_flow():
    fig, ax = canvas()
    ax.add_patch(FancyArrowPatch((12, 50), (88, 50), arrowstyle="-|>",
                 mutation_scale=26, lw=2.4, color="#333"))
    save(fig, "flow.png")


def sym_erd_entity():
    fig, ax = canvas()
    ax.add_patch(Rectangle((14, 22), 72, 56, fc="#f5f7fc", ec=BLUE, lw=2))
    ax.add_patch(Rectangle((14, 62), 72, 16, fc=BLUE, ec=BLUE))
    ax.text(50, 70, "Entitas", ha="center", va="center", color="white", fontsize=9, fontweight="bold")
    ax.plot([20, 80], [52, 52], color="#9aa3ad", lw=1.3)
    ax.plot([20, 80], [40, 40], color="#9aa3ad", lw=1.3)
    save(fig, "erd-entity.png")


def sym_erd_attr():
    fig, ax = canvas()
    ax.text(50, 66, "PK  id", ha="center", va="center", fontsize=10, color=INK, fontweight="bold")
    ax.text(50, 34, "FK  ...", ha="center", va="center", fontsize=10, color=INK)
    save(fig, "erd-attr.png")


def sym_erd_relasi():
    fig, ax = canvas()
    ax.add_patch(Rectangle((6, 38), 24, 24, fc="#f5f7fc", ec=BLUE, lw=1.8))
    ax.add_patch(Rectangle((70, 38), 24, 24, fc="#f5f7fc", ec=BLUE, lw=1.8))
    ax.add_patch(FancyArrowPatch((30, 50), (70, 50), arrowstyle="-", lw=1.8, color="#555"))
    ax.text(40, 60, "1", ha="center", fontsize=11, color="#b03a2e", fontweight="bold")
    ax.text(60, 60, "N", ha="center", fontsize=11, color="#b03a2e", fontweight="bold")
    save(fig, "erd-relasi.png")


if __name__ == "__main__":
    sym_terminator(); sym_process(); sym_io(); sym_decision(); sym_flowline()
    sym_entity(); sym_proc_blue(); sym_proc_green(); sym_datastore(); sym_flow()
    sym_erd_entity(); sym_erd_attr(); sym_erd_relasi()
    print("Selesai membuat simbol.")
