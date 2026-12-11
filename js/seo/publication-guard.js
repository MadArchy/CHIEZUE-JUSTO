import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { validateSiteConfig } from "./config.js";
import { buildInventory } from "./inventory.js";

export function computeCandidateFingerprint({ siteRaw, products, commerce } = {}) {
  const payload = {
    siteUrl: siteRaw?.siteUrl ?? null,
    indexingEnabled: siteRaw?.indexingEnabled === true,
    publicationApproved: siteRaw?.publicationApproved === true,
    products: (products || []).map((p) => ({
      id: p.id,
      launchPrice: p.launchPrice,
      regularPrice: p.regularPrice,
      promotionStatus: p.promotionStatus,
      imageStatus: p.imageStatus,
    })),
    whatsapp: {
      enabled: commerce?.whatsappEnabled === true,
      confirmed: commerce?.whatsappConfirmed === true,
      hasNumber: Boolean(commerce?.whatsappNumber),
    },
  };
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export const HTML_RUNTIME = [
  "index.html",
  "joyeria.html",
  "colecciones.html",
  "bolsa.html",
  "404.html",
];

export function evaluatePublicationReadiness({
  root,
  siteRaw,
  commerce,
  products,
  visualApproval = false,
  chz07Complete = false,
  qaComplete = false,
  candidateFingerprint = null,
  approvedFingerprint = null,
} = {}) {
  const { ok, errors, config } = validateSiteConfig(siteRaw || {});
  const blocks = [];
  const fingerprint = computeCandidateFingerprint({ siteRaw, products, commerce });
  const approved = approvedFingerprint || siteRaw?.approvedFingerprint || null;
  const candidate = candidateFingerprint || fingerprint;
  if (!ok) blocks.push(...errors.map((e) => `SITE_CONFIG:${e}`));
  if (!config.siteUrl) blocks.push("OFFICIAL_DOMAIN");
  if (!config.publicationApproved) blocks.push("HUMAN_PUBLICATION_APPROVAL");
  if (config.indexingEnabled && !config.publicationApproved) blocks.push("PREMATURE_INDEXING");
  if (config.indexingEnabled && !config.siteUrl) blocks.push("INDEXING_WITHOUT_DOMAIN");
  if (!visualApproval) blocks.push("VISUAL_APPROVAL");
  if (!chz07Complete) blocks.push("CHZ-07_INCOMPLETE");
  if (!qaComplete) blocks.push("QA_INCOMPLETE");
  if (!commerce?.whatsappConfirmed || !commerce?.whatsappEnabled || !commerce?.whatsappNumber) {
    blocks.push("WHATSAPP");
  }
  if (commerce?.whatsappNumber && !/^\d{10,15}$/.test(String(commerce.whatsappNumber).trim())) {
    blocks.push("WHATSAPP_INVALID_NUMBER");
  }
  if (commerce?.whatsappEnabled && !commerce?.whatsappConfirmed) blocks.push("WHATSAPP_INCONSISTENT");
  if ((products || []).some((p) => p.imageStatus === "placeholder" || (p.images || []).some((img) => img.status === "placeholder"))) {
    blocks.push("OFFICIAL_PHOTOGRAPHY");
  }
  if ((products || []).some((p) => (p.images || []).some((img) => img.status === "official" && (!img.src || !fs.existsSync(path.join(root, img.src)))))) {
    blocks.push("OFFICIAL_PHOTOGRAPHY_MISSING");
  }
  if (config.defaultSocialImage && String(config.defaultSocialImage).includes("placeholder")) {
    blocks.push("PLACEHOLDER_SOCIAL_IMAGE");
  }

  const logoOfficial = path.join(root, "assets/icons/logo-chiezue.svg");
  if (!fs.existsSync(logoOfficial)) blocks.push("OFFICIAL_LOGO");
  if (!fs.existsSync(path.join(root, "referencias"))) blocks.push("ORIGINAL_REFERENCES");
  if (!fs.existsSync(path.join(root, "legal"))) blocks.push("LEGAL_POLICIES");
  if (config.indexingEnabled && !fs.existsSync(path.join(root, "sitemap.xml"))) blocks.push("SITEMAP_UNPUBLISHED");

  const inventory = buildInventory({ products: products || [], siteConfig: config });
  let placeholderPages = 0;
  for (const page of inventory) {
    const file = path.join(root, page.file);
    if (!fs.existsSync(file)) {
      blocks.push(`MISSING_HTML:${page.file}`);
      continue;
    }
    const html = fs.readFileSync(file, "utf8");
    if (html.includes('data-placeholder="true"') || html.includes("NO PUBLICABLE")) {
      placeholderPages += 1;
    }
    if (/property="og:image"[^>]+placeholder/i.test(html)) {
      blocks.push(`PLACEHOLDER_AS_OFFICIAL_IMAGE:${page.file}`);
    }
  }
  if (placeholderPages > 0) blocks.push("PLACEHOLDER_ASSETS");

  const promo = (products || []).filter((p) => p.promotionStatus !== "unconfirmed");
  if ((products || []).some((p) => p.promotionStatus === "unconfirmed") && htmlClaimsLivePromo(root, inventory)) {
    blocks.push("UNCONFIRMED_PROMO_AS_LIVE");
  }
  if (promo.length && htmlClaimsLivePromo(root, inventory)) {
    blocks.push("PROMO_STATUS_DRIFT");
  }

  if (config.publicationApproved && !approved) blocks.push("APPROVAL_WITHOUT_FINGERPRINT");
  if (config.publicationApproved && approved && candidate && approved !== candidate) {
    blocks.push("STALE_APPROVAL_FINGERPRINT");
  }

  const unique = [...new Set(blocks)];
  return {
    config,
    blocks: unique,
    PUBLICATION_READINESS_STATUS: unique.length === 0 ? "READY" : "BLOCKED",
    placeholderPages,
    visualApproval,
    chz07Complete,
    qaComplete,
    candidateFingerprint: fingerprint,
    approvedFingerprint: approved,
  };
}

function htmlClaimsLivePromo(root, inventory) {
  return inventory.some((page) => {
    const file = path.join(root, page.file);
    if (!fs.existsSync(file)) return false;
    const html = fs.readFileSync(file, "utf8");
    return /oferta vigente confirmada|descuento vigente/i.test(html);
  });
}
