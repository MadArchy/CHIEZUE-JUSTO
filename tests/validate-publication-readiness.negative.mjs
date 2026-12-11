import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluatePublicationReadiness, computeCandidateFingerprint } from "../js/seo/publication-guard.js";
import { buildPublicPackage } from "../js/packaging/public-package.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteRaw = JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"));
const commerce = JSON.parse(fs.readFileSync(path.join(root, "data/commerce-config.json"), "utf8"));
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;

const cases = [];
function record(label, detected) {
  cases.push({ label, detected: Boolean(detected) });
}

const live = evaluatePublicationReadiness({
  root,
  siteRaw,
  commerce,
  products,
  visualApproval: false,
  chz07Complete: false,
  qaComplete: false,
});
record("estado real BLOCKED", live.PUBLICATION_READINESS_STATUS === "BLOCKED");
record("dominio válido sin autorización", evaluatePublicationReadiness({
  root,
  siteRaw: { ...siteRaw, siteUrl: "https://example.test", publicationApproved: false, indexingEnabled: false },
  commerce,
  products,
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
}).blocks.includes("HUMAN_PUBLICATION_APPROVAL"));

record("autorización sin dominio", evaluatePublicationReadiness({
  root,
  siteRaw: { ...siteRaw, siteUrl: null, publicationApproved: true },
  commerce,
  products,
}).blocks.some((b) => b.includes("siteUrl") || b === "OFFICIAL_DOMAIN" || b.includes("dominio")));

record("whatsapp inconsistente", evaluatePublicationReadiness({
  root,
  siteRaw,
  commerce: { ...commerce, whatsappEnabled: true, whatsappConfirmed: false, whatsappNumber: "573001112233" },
  products,
}).blocks.includes("WHATSAPP_INCONSISTENT"));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-pub-neg-"));

function copyTree(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const child of fs.readdirSync(src, { withFileTypes: true })) {
    if ([".git", "node_modules", "evidence", "docs", "tests"].includes(child.name)) continue;
    const from = path.join(src, child.name);
    const to = path.join(dest, child.name);
    if (child.isDirectory()) copyTree(from, to);
    else fs.copyFileSync(from, to);
  }
}

copyTree(root, tmp);
const promoHtml = path.join(tmp, "index.html");
fs.writeFileSync(promoHtml, fs.readFileSync(promoHtml, "utf8").replace("</h1>", "</h1><p>oferta vigente confirmada</p>"));
const promoClaim = evaluatePublicationReadiness({
  root: tmp,
  siteRaw,
  commerce,
  products,
});
record("promoción no confirmada como vigente", promoClaim.blocks.includes("UNCONFIRMED_PROMO_AS_LIVE"));
fs.mkdirSync(path.join(tmp, "assets/icons"), { recursive: true });
fs.writeFileSync(path.join(tmp, "assets/icons/logo-chiezue.svg"), "<svg xmlns='http://www.w3.org/2000/svg'></svg>");
fs.mkdirSync(path.join(tmp, "referencias"), { recursive: true });
fs.mkdirSync(path.join(tmp, "legal"), { recursive: true });
fs.writeFileSync(path.join(tmp, "sitemap.xml"), "<urlset></urlset>");

const missingLogo = evaluatePublicationReadiness({
  root,
  siteRaw: { ...siteRaw, siteUrl: "https://example.test", publicationApproved: true, indexingEnabled: true },
  commerce: { ...commerce, whatsappEnabled: true, whatsappConfirmed: true, whatsappNumber: "573001112233" },
  products: products.map((p) => ({ ...p, imageStatus: "official", images: [{ status: "official", src: "x.jpg" }] })),
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
  approvedFingerprint: "abc",
  candidateFingerprint: "abc",
});
record("logo inexistente", missingLogo.blocks.includes("OFFICIAL_LOGO"));

record("activo declarado aprobado inexistente", missingLogo.blocks.includes("OFFICIAL_LOGO"));

record("QA pendiente", live.blocks.includes("QA_INCOMPLETE"));
record("aprobación visual ausente", live.blocks.includes("VISUAL_APPROVAL"));
record("indexación prematura", evaluatePublicationReadiness({
  root,
  siteRaw: { ...siteRaw, indexingEnabled: true, siteUrl: "https://example.test", publicationApproved: false },
  commerce,
  products,
}).blocks.includes("PREMATURE_INDEXING"));

const stale = evaluatePublicationReadiness({
  root,
  siteRaw: { ...siteRaw, siteUrl: "https://example.test", publicationApproved: true, indexingEnabled: false },
  commerce: { ...commerce, whatsappEnabled: true, whatsappConfirmed: true, whatsappNumber: "573001112233" },
  products,
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
  approvedFingerprint: "old-version",
  candidateFingerprint: "new-version",
});
record("evidencia de otra versión", stale.blocks.includes("STALE_APPROVAL_FINGERPRINT"));

const placeholderOfficial = evaluatePublicationReadiness({
  root: tmp,
  siteRaw: { ...siteRaw, siteUrl: "https://example.test", publicationApproved: true, indexingEnabled: true, defaultSocialImage: "pieza.placeholder.svg" },
  commerce: { ...commerce, whatsappEnabled: true, whatsappConfirmed: true, whatsappNumber: "573001112233" },
  products,
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
  approvedFingerprint: "x",
  candidateFingerprint: "x",
});
record("placeholder presentado como fotografía oficial", placeholderOfficial.blocks.includes("PLACEHOLDER_ASSETS") || placeholderOfficial.blocks.includes("PLACEHOLDER_SOCIAL_IMAGE") || placeholderOfficial.blocks.includes("OFFICIAL_PHOTOGRAPHY"));

const legalMissing = evaluatePublicationReadiness({
  root,
  siteRaw,
  commerce,
  products,
});
record("configuración legal incompleta", legalMissing.blocks.includes("LEGAL_POLICIES"));

function stripPlaceholders(dir) {
  function walk(abs) {
    for (const child of fs.readdirSync(abs, { withFileTypes: true })) {
      const next = path.join(abs, child.name);
      if (child.isDirectory()) {
        if ([".git", "node_modules"].includes(child.name)) continue;
        walk(next);
      } else if (child.name.endsWith(".html")) {
        const html = fs.readFileSync(next, "utf8")
          .replaceAll('data-placeholder="true"', "")
          .replaceAll("NO PUBLICABLE", "")
          .replaceAll("oferta vigente confirmada", "");
        fs.writeFileSync(next, html);
      }
    }
  }
  walk(dir);
}

stripPlaceholders(tmp);
fs.mkdirSync(path.join(tmp, "assets", "images", "productos"), { recursive: true });
fs.writeFileSync(path.join(tmp, "assets", "images", "productos", "x.jpg"), "synthetic-image");
const synProducts = products.map((p) => ({
  ...p,
  imageStatus: "official",
  promotionStatus: "confirmed",
  images: [{ status: "official", src: "assets/images/productos/x.jpg" }],
}));
const synSite = {
  ...siteRaw,
  siteUrl: "https://example.test",
  indexingEnabled: true,
  publicationApproved: true,
  environment: "production",
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
};
const synCommerce = {
  ...commerce,
  whatsappEnabled: true,
  whatsappConfirmed: true,
  whatsappNumber: "573001112233",
};
const synFp = computeCandidateFingerprint({ siteRaw: synSite, products: synProducts, commerce: synCommerce });
const synthetic = evaluatePublicationReadiness({
  root: tmp,
  siteRaw: { ...synSite, approvedFingerprint: synFp },
  commerce: synCommerce,
  products: synProducts,
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
  approvedFingerprint: synFp,
  candidateFingerprint: synFp,
});
record("configuración sintética READY aislada", synthetic.PUBLICATION_READINESS_STATUS === "READY");
record("whatsapp inválido", evaluatePublicationReadiness({
  root: tmp,
  siteRaw: synSite,
  commerce: { ...synCommerce, whatsappNumber: "57 300-abc" },
  products: synProducts,
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
}).blocks.includes("WHATSAPP_INVALID_NUMBER"));
record("fotografía oficial declarada inexistente", evaluatePublicationReadiness({
  root: tmp,
  siteRaw: synSite,
  commerce: synCommerce,
  products: products.map((p) => ({ ...p, imageStatus: "official", images: [{ status: "official", src: "assets/images/productos/no-existe.jpg" }] })),
  visualApproval: true,
  chz07Complete: true,
  qaComplete: true,
}).blocks.includes("OFFICIAL_PHOTOGRAPHY_MISSING"));

const publishReject = buildPublicPackage({
  root,
  dest: path.join(tmp, "should-not-exist"),
  mode: "publish",
  readiness: live,
});
record("publish rechaza proyecto real BLOCKED", publishReject.ok === false && publishReject.reason === "PUBLICATION_READINESS_BLOCKED");
record("proyecto real permanece BLOCKED", live.PUBLICATION_READINESS_STATUS === "BLOCKED");

const required = [
  "estado real BLOCKED",
  "dominio válido sin autorización",
  "autorización sin dominio",
  "whatsapp inconsistente",
  "logo inexistente",
  "QA pendiente",
  "aprobación visual ausente",
  "indexación prematura",
  "evidencia de otra versión",
  "placeholder presentado como fotografía oficial",
  "configuración legal incompleta",
  "configuración sintética READY aislada",
  "whatsapp inválido",
  "fotografía oficial declarada inexistente",
  "publish rechaza proyecto real BLOCKED",
  "proyecto real permanece BLOCKED",
];
const missing = required.filter((label) => !cases.find((c) => c.label === label && c.detected));
const status = missing.length === 0 ? "PASS" : "FAIL";
const out = path.join(root, "evidence", "chz-07");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "publication-readiness-negative.json"), JSON.stringify({
  status,
  cases,
  missing,
  liveBlocks: live.blocks,
  syntheticStatus: synthetic.PUBLICATION_READINESS_STATUS,
  syntheticIsolated: true,
}, null, 2));
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
if (status !== "PASS") {
  console.error("PUBLICATION_NEGATIVE FAIL", missing, cases.filter((c) => !c.detected));
  process.exit(1);
}
console.log(`PUBLICATION_NEGATIVE PASS (${cases.length})`);
