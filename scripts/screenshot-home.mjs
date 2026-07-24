// Memotret halaman utama situs (publik) lalu menyimpannya ke public/.
//   node scripts/screenshot-home.mjs [url] [outFile]
import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";

const URL =
  process.argv[2] || "https://sistem-informasi-kependudukan-desa.vercel.app/";
const OUT = process.argv[3] || "screenshot-beranda.png";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];
const findChrome = () => {
  for (const p of CHROME_CANDIDATES) if (existsSync(p)) return p;
  throw new Error("Chrome/Edge tidak ditemukan.");
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const main = async () => {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--window-size=1440,900"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 60000 });

  // Picu lazy-load dengan menggulir seluruh halaman, lalu kembali ke atas
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = 600;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        y += step;
        if (y >= document.body.scrollHeight) {
          clearInterval(timer);
          window.scrollTo(0, 0);
          resolve();
        }
      }, 120);
    });
  });
  await sleep(3500); // beri waktu gambar & font selesai dimuat

  await page.screenshot({ path: `public/${OUT}`, fullPage: true });
  console.log(`✓ Tersimpan: public/${OUT}`);
  await browser.close();
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
