// Login ke situs Vercel lalu memotret halaman dashboard admin & warga.
// Output: skripsi/img/ss-admin-*.png dan ss-warga-*.png
import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";

const BASE = "https://sistem-informasi-kependudukan-desa.vercel.app";

const ADMIN = { email: "ahmadadptr@gmail.com", password: "bagas123456" };
const WARGA = { email: "budisantoso@gmail.com", password: "budi123456" };

const ADMIN_PAGES = [
  ["/admin", "ss-admin-dashboard.png"],
  ["/admin/penduduk", "ss-admin-penduduk.png"],
  ["/admin/penduduk/tambah", "ss-admin-penduduk-tambah.png"],
  ["/admin/kk", "ss-admin-kk.png"],
  ["/admin/wilayah", "ss-admin-wilayah.png"],
  ["/admin/surat/jenis", "ss-admin-jenis-surat.png"],
  ["/admin/surat/permohonan", "ss-admin-permohonan.png"],
  ["/admin/laporan-perubahan", "ss-admin-laporan.png"],
  ["/admin/antrian", "ss-admin-antrian.png"],
  ["/admin/bansos", "ss-admin-bansos.png"],
  ["/admin/berita", "ss-admin-berita.png"],
  ["/admin/berita/tambah", "ss-admin-berita-tambah.png"],
  ["/admin/berita/kategori", "ss-admin-kategori-berita.png"],
  ["/admin/pengumuman", "ss-admin-pengumuman.png"],
  ["/admin/statistik", "ss-admin-statistik.png"],
  ["/admin/cetak-laporan", "ss-admin-cetak-laporan.png"],
  ["/admin/peta", "ss-admin-peta.png"],
  ["/admin/log-aktivitas", "ss-admin-log.png"],
];
const WARGA_PAGES = [
  ["/warga", "ss-warga-dashboard.png"],
  ["/warga/profil", "ss-warga-profil.png"],
  ["/warga/keluarga", "ss-warga-keluarga.png"],
  ["/warga/surat", "ss-warga-surat.png"],
  ["/warga/laporan", "ss-warga-laporan.png"],
  ["/warga/notifikasi", "ss-warga-notifikasi.png"],
];

const CHROME = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(browser, cred, dashboard, pages) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  // Layar laptop IdeaPad Slim 3 15AHP10 (15.6" FHD 1920x1080)
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1.5 });

  await page.goto(`${BASE}/auth/login`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#email", { timeout: 30000 });
  await page.type("#email", cred.email, { delay: 12 });
  await page.type("#password", cred.password, { delay: 12 });
  await page.click('button[type="submit"]');
  await page
    .waitForFunction((d) => location.pathname.startsWith(d), { timeout: 30000 }, dashboard)
    .catch(() => {});
  await sleep(2500);

  const at = await page.evaluate(() => location.pathname);
  if (!at.startsWith(dashboard)) {
    console.warn(`! Login ${cred.email} gagal masuk ${dashboard} (di ${at})`);
    await ctx.close();
    return;
  }
  console.log(`Login OK: ${cred.email}`);

  for (const [path, out] of pages) {
    try {
      await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
      await sleep(3000); // tunggu data ter-fetch
      await page.screenshot({ path: `skripsi/img/${out}` });
      console.log("  OK", out);
    } catch (e) {
      console.warn("  GAGAL", out, e.message);
    }
  }
  await ctx.close();
}

const main = async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  try {
    await run(browser, ADMIN, "/admin", ADMIN_PAGES);
    await run(browser, WARGA, "/warga", WARGA_PAGES);
  } finally {
    await browser.close();
  }
};
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
