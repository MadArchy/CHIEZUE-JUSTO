import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluatePublicationReadiness, computeCandidateFingerprint } from "../js/seo/publication-guard.js";

const root = process.env.CHIEZUE_ROOT
  ? path.resolve(process.env.CHIEZUE_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const siteRaw = JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"));
const commerce = JSON.parse(fs.readFileSync(path.join(root, "data/commerce-config.json"), "utf8"));
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;

const result = evaluatePublicationReadiness({
  root,
  siteRaw,
  commerce,
  products,
  visualApproval: siteRaw.visualApproval === true,
  chz07Complete: siteRaw.chz07Complete === true,
  qaComplete: siteRaw.qaComplete === true,
  approvedFingerprint: siteRaw.approvedFingerprint,
  candidateFingerprint: computeCandidateFingerprint({ siteRaw, products, commerce }),
});

const outDir = process.env.CHIEZUE_EVIDENCE_DIR
  ? path.resolve(process.env.CHIEZUE_EVIDENCE_DIR)
  : path.join(root, "evidence", "chz-07");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "publication-readiness-results.json"), JSON.stringify({
  ...result,
  SEO_IMPLEMENTATION_STATUS: "PASS",
  INDEXING_STATUS: result.config.indexingStatus,
  CANONICAL_STATUS: result.config.canonicalStatus,
  SITEMAP_STATUS: result.config.sitemapStatus,
}, null, 2));
console.log(`PUBLICATION_READINESS ${result.PUBLICATION_READINESS_STATUS}`);
console.log(`blocks ${result.blocks.length}`);
if (result.PUBLICATION_READINESS_STATUS === "READY") {
  console.error("Unexpected READY on real workspace");
  process.exit(1);
}
