// Memotret halaman PUBLIK situs Vercel untuk lampiran/antarmuka naskah TA.
// Output: skripsi/img/ss-*.png
import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";

const BASE = "https://sistem-informasi-kependudukan-desa.vercel.app";
const PAGES = [
  ["", "ss-beranda.png"],
  ["/profil-desa", "ss-profil-desa.png"],
  ["/berita", "ss-berita.png"],
  ["/statistik", "ss-statistik.png"],
  ["/pengumuman", "ss-pengumuman.png"],
  ["/antrian", "ss-antrian.png"],
  ["/auth/login", "ss-login.png"],
  ["/auth/register", "ss-register.png"],
];

const CHROME = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const main = async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();
  // Layar laptop IdeaPad Slim 3 15AHP10 (15.6" FHD 1920x1080)
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1.5 });
  for (const [path, out] of PAGES) {
    try {
      await page.goto(`${BASE}${path}`, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      // muat gambar di atas lipatan lalu kembali ke atas
      await page.evaluate(async () => {
        window.scrollTo(0, 600);
        await new Promise((r) => setTimeout(r, 400));
        window.scrollTo(0, 0);
      });
      await sleep(2500);
      // hanya satu layar (viewport), tidak full-page memanjang ke bawah
      await page.screenshot({ path: `skripsi/img/${out}`, fullPage: false });
      console.log("OK", out);
    } catch (e) {
      console.warn("GAGAL", out, e.message);
    }
  }
  await browser.close();
};
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
