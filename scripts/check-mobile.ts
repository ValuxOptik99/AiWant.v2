/**
 * Verificare automată a layout-ului mobil pentru /portal și /admin.
 *
 *   npx tsx scripts/check-mobile.ts
 *
 * Navighează (read-only) fiecare rută statică găsită sub app/portal și
 * app/admin, la 3 viewport-uri, și verifică: overflow orizontal, tap targets
 * sub 44×44px, input-uri cu font-size sub 16px și acoperirea conținutului de
 * către bottom nav-ul fix. Nu trimite niciun formular în afară de login și nu
 * apasă butoane de acțiune — baza de date din .env poate fi cea de producție.
 *
 * Variabile de mediu (vezi .env.local.example):
 *   BASE_URL                 — implicit http://localhost:3000
 *   CHECK_CLIENT_EMAIL / CHECK_CLIENT_PASSWORD — cont CLIENT pentru /portal
 *   CHECK_ADMIN_EMAIL / CHECK_ADMIN_PASSWORD   — cont ADMIN pentru /admin
 *
 * Dacă o pereche de credențiale lipsește, acea zonă e sărită (nu eșuează).
 * Rutele publice /auth/login și /auth/register sunt verificate mereu.
 *
 * Ieșire: cod 0 dacă nu există niciun FAIL, 1 altfel (WARN nu blochează).
 */

import { chromium, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { readdirSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type StorageState = Awaited<ReturnType<BrowserContext["storageState"]>>;

// ── Config ───────────────────────────────────────────────────────────────────

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const CLIENT_EMAIL = process.env.CHECK_CLIENT_EMAIL;
const CLIENT_PASSWORD = process.env.CHECK_CLIENT_PASSWORD;
const ADMIN_EMAIL = process.env.CHECK_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.CHECK_ADMIN_PASSWORD;

const REPORT_DIR = join(process.cwd(), "scripts", ".mobile-report");

type Viewport = { name: string; width: number; height: number; isMobile: boolean };

const VIEWPORTS: Viewport[] = [
  { name: "375x812", width: 375, height: 812, isMobile: true },
  { name: "390x844", width: 390, height: 844, isMobile: true },
  { name: "768x1024", width: 768, height: 1024, isMobile: false },
];

// ── Descoperirea rutelor din app/portal și app/admin ────────────────────────

type RouteInfo = { route: string; isDynamic: boolean };

function findPageRoutes(rootDir: string, baseSegment: string): RouteInfo[] {
  const results: RouteInfo[] = [];

  function walk(dir: string, segs: string[]) {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        walk(full, [...segs, entry]);
      } else if (entry === "page.tsx") {
        results.push({
          route: "/" + segs.join("/"),
          isDynamic: segs.some((s) => s.startsWith("[") && s.endsWith("]")),
        });
      }
    }
  }

  walk(rootDir, [baseSegment]);
  return results.sort((a, b) => a.route.localeCompare(b.route));
}

const portalRoutes = findPageRoutes(join(process.cwd(), "app", "portal"), "portal");
const adminRoutes = findPageRoutes(join(process.cwd(), "app", "admin"), "admin");

// Reguli de rezolvare pentru segmentele dinamice ([id]): ruta-listă de unde se
// ia primul link real și tiparul care extrage id-ul din href.
const DYNAMIC_RESOLVERS: { template: string; listRoute: string; hrefPattern: RegExp }[] = [
  { template: "/portal/projects/[id]", listRoute: "/portal/projects", hrefPattern: /^\/portal\/projects\/([^/?#]+)\/?$/ },
  { template: "/admin/clients/[id]", listRoute: "/admin/clients", hrefPattern: /^\/admin\/clients\/([^/?#]+)\/?$/ },
  { template: "/admin/projects/[id]", listRoute: "/admin/projects", hrefPattern: /^\/admin\/projects\/(?!new\/?$)([^/?#]+)\/?$/ },
  { template: "/admin/blog/[id]/edit", listRoute: "/admin/blog", hrefPattern: /^\/admin\/blog\/([^/?#]+)\/edit\/?$/ },
];

// ── Tipuri de rezultat ───────────────────────────────────────────────────────

type OverflowOffender = { tag: string; cls: string; right: number };
type SmallTarget = { selector: string; w: number; h: number };
type SmallInput = { selector: string; fontSize: number };

type CheckResult = {
  area: string;
  route: string;
  resolvedUrl: string;
  viewport: string;
  overflow: boolean;
  overflowOffenders: OverflowOffender[];
  smallTargets: SmallTarget[];
  smallInputs: SmallInput[];
  overlap: boolean | null;
  skippedReason?: string;
  error?: string;
};

const results: CheckResult[] = [];
const notes: string[] = [];

function slugify(route: string): string {
  const clean = route.replace(/^\//, "") || "root";
  const safe = clean.replace(/[^a-zA-Z0-9-_]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
  return safe || "root";
}

// ── Login ────────────────────────────────────────────────────────────────────

async function login(browser: Browser, email: string, password: string): Promise<StorageState | null> {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto(`${BASE_URL}/auth/login`, { waitUntil: "networkidle" });
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => !url.pathname.startsWith("/auth"), { timeout: 15000 });
    const state = await context.storageState();
    await context.close();
    return state;
  } catch {
    await context.close();
    return null;
  }
}

// ── Rezolvarea id-urilor dinamice ───────────────────────────────────────────

async function resolveDynamicIds(
  page: Page,
  resolvers: { template: string; listRoute: string; hrefPattern: RegExp }[]
): Promise<Map<string, string | null>> {
  const resolved = new Map<string, string | null>();
  for (const r of resolvers) {
    try {
      await page.goto(`${BASE_URL}${r.listRoute}`, { waitUntil: "networkidle" });
      const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href") || ""));
      let id: string | null = null;
      for (const href of hrefs) {
        const m = href.match(r.hrefPattern);
        if (m) {
          id = m[1];
          break;
        }
      }
      resolved.set(r.template, id);
      if (!id) notes.push(`Niciun link real găsit pe ${r.listRoute} pentru a rezolva ${r.template} — sărit.`);
    } catch (err) {
      resolved.set(r.template, null);
      notes.push(`Eroare la rezolvarea ${r.template} din ${r.listRoute}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return resolved;
}

function concreteRoutesFor(routes: RouteInfo[], resolvedIds: Map<string, string | null>): { template: string; url: string | null; skip?: string }[] {
  return routes.map((r) => {
    if (!r.isDynamic) return { template: r.route, url: r.route };
    const match = DYNAMIC_RESOLVERS.find((d) => r.route === d.template || r.route.startsWith(d.template + "/"));
    if (!match) return { template: r.route, url: null, skip: "nicio regulă de rezolvare definită pentru acest segment dinamic" };
    const id = resolvedIds.get(match.template);
    if (!id) return { template: r.route, url: null, skip: `id nerezolvat (${match.listRoute} nu are niciun link)` };
    const concreteBase = match.template.replace("[id]", id);
    return { template: r.route, url: r.route.replace(match.template, concreteBase) };
  });
}

// ── Verificări în pagină ─────────────────────────────────────────────────────

async function checkOverflow(page: Page): Promise<{ overflowing: boolean; offenders: OverflowOffender[] }> {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflowing = doc.scrollWidth > window.innerWidth + 1;
    if (!overflowing) return { overflowing: false, offenders: [] as OverflowOffender[] };
    const all = Array.from(document.querySelectorAll<HTMLElement>("body *"));
    const offenders = all
      .map((el) => {
        const rect = el.getBoundingClientRect();
        return { tag: el.tagName.toLowerCase(), cls: (el.getAttribute("class") || "").slice(0, 60), right: Math.round(rect.right) };
      })
      .filter((o) => o.right > window.innerWidth + 1)
      .sort((a, b) => b.right - a.right)
      .slice(0, 5);
    return { overflowing: true, offenders };
  });
}

async function checkTapTargets(page: Page): Promise<SmallTarget[]> {
  return page.evaluate(() => {
    const selector = 'a, button, [role="button"], input[type="checkbox"], input[type="radio"], summary';
    const els = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const out: { selector: string; w: number; h: number }[] = [];
    for (const el of els) {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
      if (el.tagName.toLowerCase() === "a" && el.closest("p")) continue; // link inline în text
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (rect.width < 44 || rect.height < 44) {
        const cls = (el.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 2).join(".");
        out.push({
          selector: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : cls ? `.${cls}` : ""),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        });
      }
    }
    return out;
  });
}

async function checkInputFontSize(page: Page): Promise<SmallInput[]> {
  return page.evaluate(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("input, select, textarea"));
    const out: { selector: string; fontSize: number }[] = [];
    for (const el of els) {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const size = parseFloat(style.fontSize);
      if (size < 16) {
        const cls = (el.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 2).join(".");
        out.push({
          selector: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : cls ? `.${cls}` : ""),
          fontSize: size,
        });
      }
    }
    return out;
  });
}

async function checkBottomNavOverlap(page: Page): Promise<boolean | null> {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(150);
  return page.evaluate(() => {
    const main = document.querySelector("main");
    if (!main) return null;
    const navEl = Array.from(document.querySelectorAll<HTMLElement>("body *")).find((el) => {
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed") return false;
      const rect = el.getBoundingClientRect();
      return rect.height > 0 && rect.bottom >= window.innerHeight - 2;
    });
    if (!navEl) return false; // fără bottom nav fix pe această rută/viewport
    const navRect = navEl.getBoundingClientRect();
    const candidates = Array.from(main.querySelectorAll<HTMLElement>("*")).filter((el) => {
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return rect.width > 0 && rect.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
    });
    const last = candidates[candidates.length - 1];
    if (!last) return false;
    const lastRect = last.getBoundingClientRect();
    return lastRect.bottom > navRect.top + 1;
  });
}

// ── Rularea unei singure rute × viewport ────────────────────────────────────

async function checkRoute(
  page: Page,
  area: string,
  template: string,
  url: string,
  viewport: Viewport
): Promise<CheckResult> {
  const result: CheckResult = {
    area,
    route: template,
    resolvedUrl: url,
    viewport: viewport.name,
    overflow: false,
    overflowOffenders: [],
    smallTargets: [],
    smallInputs: [],
    overlap: null,
  };

  try {
    await page.goto(`${BASE_URL}${url}`, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(300); // lasă redirect-urile client-side (ex: onboarding) să se declanșeze

    const finalPath = new URL(page.url()).pathname;
    if (finalPath !== url) {
      result.skippedReason = `redirecționat către ${finalPath}`;
      return result;
    }

    const overflow = await checkOverflow(page);
    result.overflow = overflow.overflowing;
    result.overflowOffenders = overflow.offenders;

    if (viewport.isMobile) {
      result.smallTargets = await checkTapTargets(page);
      result.smallInputs = await checkInputFontSize(page);
      result.overlap = await checkBottomNavOverlap(page);
    }

    const shotDir = join(REPORT_DIR, area, viewport.name);
    mkdirSync(shotDir, { recursive: true });
    await page.screenshot({ path: join(shotDir, `${slugify(template)}.png`), fullPage: true });
  } catch (err) {
    result.error = err instanceof Error ? err.message : String(err);
  }

  return result;
}

// ── Orchestrare per zonă (client / admin / public) ──────────────────────────

async function runArea(
  browser: Browser,
  area: string,
  storageState: StorageState | undefined,
  routes: { template: string; url: string | null; skip?: string }[]
) {
  for (const r of routes) {
    if (!r.url) {
      results.push({
        area,
        route: r.template,
        resolvedUrl: "",
        viewport: "-",
        overflow: false,
        overflowOffenders: [],
        smallTargets: [],
        smallInputs: [],
        overlap: null,
        skippedReason: r.skip,
      });
      console.log(`  ⏭  ${r.template} — sărit (${r.skip})`);
      continue;
    }

    for (const viewport of VIEWPORTS) {
      const context: BrowserContext = await browser.newContext({
        storageState,
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.isMobile,
        hasTouch: viewport.isMobile,
      });
      const page = await context.newPage();
      const result = await checkRoute(page, area, r.template, r.url, viewport);
      await context.close();
      results.push(result);

      if (result.error) {
        console.log(`  ✗ ${area} ${r.template} @ ${viewport.name} — eroare: ${result.error}`);
      } else if (result.skippedReason) {
        console.log(`  ⏭  ${area} ${r.template} @ ${viewport.name} — ${result.skippedReason}`);
      } else {
        const fail = result.overflow || result.smallInputs.length > 0 || result.overlap === true;
        const warn = !fail && result.smallTargets.length > 0;
        const mark = fail ? "✗ FAIL" : warn ? "△ WARN" : "✓ OK";
        console.log(
          `  ${mark}  ${area} ${r.template} @ ${viewport.name}` +
            (result.overflow ? " [overflow]" : "") +
            (result.smallInputs.length ? ` [${result.smallInputs.length} input-uri <16px]` : "") +
            (result.overlap ? " [acoperit de bottom nav]" : "") +
            (result.smallTargets.length ? ` [${result.smallTargets.length} tap targets <44px]` : "")
        );
      }
    }
  }
}

// ── Raport ───────────────────────────────────────────────────────────────────

function writeReport() {
  mkdirSync(REPORT_DIR, { recursive: true });

  const lines: string[] = [];
  lines.push("# Raport verificare mobil — /portal și /admin");
  lines.push("");
  lines.push(`Generat: ${new Date().toISOString()}`);
  lines.push(`BASE_URL: ${BASE_URL}`);
  lines.push("");
  lines.push("| Zonă | Rută | Viewport | Overflow | Tap targets mici | Input-uri <16px | Acoperit de bottom nav |");
  lines.push("|---|---|---|---|---|---|---|");

  for (const r of results) {
    if (r.skippedReason) {
      lines.push(`| ${r.area} | ${r.route} | ${r.viewport} | — sărit: ${r.skippedReason} | | | |`);
      continue;
    }
    if (r.error) {
      lines.push(`| ${r.area} | ${r.route} | ${r.viewport} | — eroare: ${r.error} | | | |`);
      continue;
    }
    lines.push(
      `| ${r.area} | ${r.route} | ${r.viewport} | ${r.overflow ? "FAIL" : "OK"} | ${r.smallTargets.length} | ${r.smallInputs.length} | ${
        r.overlap === null ? "n/a" : r.overlap ? "FAIL" : "OK"
      } |`
    );
  }

  const fails = results.filter((r) => r.overflow || r.smallInputs.length > 0 || r.overlap === true);
  if (fails.length > 0) {
    lines.push("");
    lines.push("## FAIL — detalii");
    for (const r of fails) {
      lines.push("");
      lines.push(`### ${r.area} ${r.route} @ ${r.viewport}`);
      if (r.overflow) {
        lines.push("- Overflow orizontal. Cele mai late 5 elemente:");
        for (const o of r.overflowOffenders) lines.push(`  - \`<${o.tag} class="${o.cls}">\` — margine dreaptă la ${o.right}px`);
      }
      if (r.smallInputs.length > 0) {
        lines.push(`- Input-uri cu font-size sub 16px (${r.smallInputs.length}):`);
        for (const i of r.smallInputs) lines.push(`  - \`${i.selector}\` — ${i.fontSize}px`);
      }
      if (r.overlap) lines.push("- Ultimul element din <main> este acoperit de bottom nav-ul fix.");
    }
  }

  const warns = results.filter((r) => !r.overflow && r.smallInputs.length === 0 && r.overlap !== true && r.smallTargets.length > 0);
  if (warns.length > 0) {
    lines.push("");
    lines.push("## WARN — tap targets sub 44×44px");
    for (const r of warns) {
      lines.push(`- ${r.area} ${r.route} @ ${r.viewport}: ${r.smallTargets.map((t) => `${t.selector} (${t.w}×${t.h})`).join(", ")}`);
    }
  }

  if (notes.length > 0) {
    lines.push("");
    lines.push("## Note");
    for (const n of notes) lines.push(`- ${n}`);
  }

  writeFileSync(join(REPORT_DIR, "report.md"), lines.join("\n") + "\n", "utf8");
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`Verificare mobil pornită împotriva ${BASE_URL}\n`);

  const browser = await chromium.launch();

  // Rutele publice se verifică mereu, fără login.
  console.log("Zonă: public (/auth/login, /auth/register)");
  await runArea(
    browser,
    "public",
    undefined,
    [
      { template: "/auth/login", url: "/auth/login" },
      { template: "/auth/register", url: "/auth/register" },
    ]
  );

  if (CLIENT_EMAIL && CLIENT_PASSWORD) {
    console.log("\nZonă: portal (client)");
    const state = await login(browser, CLIENT_EMAIL, CLIENT_PASSWORD);
    if (!state) {
      notes.push("Login client eșuat (CHECK_CLIENT_EMAIL / CHECK_CLIENT_PASSWORD) — zona /portal a fost sărită.");
      console.log("  ✗ Login eșuat — zona /portal a fost sărită.");
    } else {
      const resolverContext = await browser.newContext({ storageState: state });
      const resolverPage = await resolverContext.newPage();
      const resolvedIds = await resolveDynamicIds(
        resolverPage,
        DYNAMIC_RESOLVERS.filter((r) => r.template.startsWith("/portal"))
      );
      await resolverContext.close();
      const concrete = concreteRoutesFor(portalRoutes, resolvedIds);
      await runArea(browser, "portal", state, concrete);
    }
  } else {
    notes.push("CHECK_CLIENT_EMAIL / CHECK_CLIENT_PASSWORD lipsesc din mediu — zona /portal a fost sărită.");
    console.log("\nZonă: portal — SĂRITĂ (setează CHECK_CLIENT_EMAIL și CHECK_CLIENT_PASSWORD)");
  }

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    console.log("\nZonă: admin");
    const state = await login(browser, ADMIN_EMAIL, ADMIN_PASSWORD);
    if (!state) {
      notes.push("Login admin eșuat (CHECK_ADMIN_EMAIL / CHECK_ADMIN_PASSWORD) — zona /admin a fost sărită.");
      console.log("  ✗ Login eșuat — zona /admin a fost sărită.");
    } else {
      const resolverContext = await browser.newContext({ storageState: state });
      const resolverPage = await resolverContext.newPage();
      const resolvedIds = await resolveDynamicIds(
        resolverPage,
        DYNAMIC_RESOLVERS.filter((r) => r.template.startsWith("/admin"))
      );
      await resolverContext.close();
      const concrete = concreteRoutesFor(adminRoutes, resolvedIds);
      await runArea(browser, "admin", state, concrete);
    }
  } else {
    notes.push("CHECK_ADMIN_EMAIL / CHECK_ADMIN_PASSWORD lipsesc din mediu — zona /admin a fost sărită.");
    console.log("\nZonă: admin — SĂRITĂ (setează CHECK_ADMIN_EMAIL și CHECK_ADMIN_PASSWORD)");
  }

  await browser.close();

  writeReport();

  const fails = results.filter((r) => r.overflow || r.smallInputs.length > 0 || r.overlap === true);
  console.log(`\n${results.length} verificări rută×viewport · ${fails.length} FAIL.`);
  console.log(`Raport: scripts/.mobile-report/report.md`);

  process.exit(fails.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Eroare neașteptată:", err);
  process.exit(1);
});
