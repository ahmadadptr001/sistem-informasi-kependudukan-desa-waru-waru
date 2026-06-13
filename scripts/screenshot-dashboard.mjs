// Memotret dashboard admin & warga lalu menyimpannya ke folder public/.
// Memakai puppeteer-core + Chrome/Edge yang sudah terpasang di sistem.
//
// Jalankan (dev server harus aktif di BASE_URL):
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... WARGA_EMAIL=... WARGA_PASSWORD=... \
//   node scripts/screenshot-dashboard.mjs
import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

function findChrome() {
  for (const p of CHROME_CANDIDATES) if (existsSync(p)) return p;
  throw new Error("Chrome/Edge tidak ditemukan di lokasi umum.");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function loginAndShoot(browser, { email, password, dashboard, out }) {
  const ctx = await browser.createBrowserContext(); // sesi terpisah per peran
  const page = await ctx.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  await page.goto(`${BASE_URL}/auth/login`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("#email", { timeout: 20000 });
  await page.type("#email", email, { delay: 10 });
  await page.type("#password", password, { delay: 10 });
  await page.click('button[type="submit"]');

  // Tunggu sampai berpindah ke area dashboard
  await page
    .waitForFunction(
      (d) => location.pathname.startsWith(d),
      { timeout: 25000 },
      dashboard,
    )
    .catch(() => {});

  // Pastikan halaman dashboard termuat penuh
  await page.goto(`${BASE_URL}${dashboard}`, { waitUntil: "domcontentloaded" });
  await sleep(3000); // beri waktu data ter-fetch & animasi selesai

  const finalPath = await page.evaluate(() => location.pathname);
  if (!finalPath.startsWith(dashboard)) {
    console.warn(
      `! Tidak masuk ke ${dashboard} (berhenti di ${finalPath}). Cek kredensial/peran.`,
    );
  }

  await page.screenshot({ path: `public/${out}`, fullPage: true });
  console.log(`✓ Tersimpan: public/${out} (URL akhir: ${finalPath})`);
  await ctx.close();
}

async function main() {
  const need = [
    "ADMIN_EMAIL",
    "ADMIN_PASSWORD",
    "WARGA_EMAIL",
    "WARGA_PASSWORD",
  ];
  const missing = need.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error("Variabel kredensial belum lengkap:", missing.join(", "));
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    await loginAndShoot(browser, {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      dashboard: "/admin",
      out: "screenshot-dashboard-admin.png",
    });
    await loginAndShoot(browser, {
      email: process.env.WARGA_EMAIL,
      password: process.env.WARGA_PASSWORD,
      dashboard: "/warga",
      out: "screenshot-dashboard-warga.png",
    });
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
