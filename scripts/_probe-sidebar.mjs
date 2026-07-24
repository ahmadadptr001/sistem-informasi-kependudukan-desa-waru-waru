import puppeteer from "puppeteer-core";
import { existsSync } from "node:fs";
const C = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
const b = await puppeteer.launch({
  executablePath: C.find((p) => existsSync(p)),
  headless: "new",
  args: ["--no-sandbox"],
});
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 900 });
await p.goto("http://localhost:3000/auth/login", {
  waitUntil: "networkidle0",
  timeout: 60000,
});
await p.type("#email", "admin@waruwaru.desa.id");
await p.type("#password", "admin123456");
await p.click('button[type="submit"]');
await new Promise((r) => setTimeout(r, 7000));

const openAll = () =>
  p.evaluate(() => {
    document
      .querySelectorAll('aside button[aria-expanded="false"]')
      .forEach((btn) => btn.click());
  });

for (const h of [640, 700, 720, 768, 800, 900]) {
  await p.setViewport({ width: 1280, height: h });
  await new Promise((r) => setTimeout(r, 400));
  await openAll();
  await new Promise((r) => setTimeout(r, 400));
  const info = await p.evaluate(() => {
    const aside = document.querySelector("aside");
    const nav = aside.querySelector("nav");
    const brand = aside.firstElementChild;
    const footer = aside.lastElementChild;
    return {
      brand: Math.round(brand.getBoundingClientRect().height),
      navClient: nav.clientHeight,
      navScroll: nav.scrollHeight,
      footer: Math.round(footer.getBoundingClientRect().height),
      rows: aside.querySelectorAll("nav a").length,
      headers: aside.querySelectorAll("nav button").length,
      itemH: Math.round(
        aside.querySelector("nav a").getBoundingClientRect().height,
      ),
    };
  });
  const sisa = info.navClient - info.navScroll;
  console.log(
    `vh=${h}  brand=${info.brand} nav=${info.navClient}/${info.navScroll} footer=${info.footer} itemH=${info.itemH} rows=${info.rows}+${info.headers}  ${sisa >= 0 ? "MUAT (sisa " + sisa + "px)" : "SCROLL (kurang " + -sisa + "px)"}`,
  );
  if (h === 720) await p.screenshot({ path: "public/_probe-720.png" });
}
await b.close();
