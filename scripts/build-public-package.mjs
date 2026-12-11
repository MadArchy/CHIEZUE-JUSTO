import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluatePublicationReadiness } from "../js/seo/publication-guard.js";
import { buildPublicPackage } from "../js/packaging/public-package.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv.includes("--publish") ? "publish" : "qa";
const destArg = process.argv.find((arg) => arg.startsWith("--dest="));
const dest = destArg ? path.resolve(destArg.slice(7)) : path.join(root, ".public-qa");

const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const siteRaw = JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"));
const commerce = JSON.parse(fs.readFileSync(path.join(root, "data/commerce-config.json"), "utf8"));
const readiness = evaluatePublicationReadiness({
  root,
  siteRaw,
  commerce,
  products,
  visualApproval: siteRaw.visualApproval === true,
  chz07Complete: siteRaw.chz07Complete === true,
  qaComplete: siteRaw.qaComplete === true,
  approvedFingerprint: siteRaw.approvedFingerprint,
});

const result = buildPublicPackage({ root, dest, mode, readiness });
if (!result.ok) {
  console.error(`PACKAGE_${mode.toUpperCase()} REJECTED ${result.reason}`);
  process.exit(mode === "publish" ? 1 : 1);
}
console.log(`PACKAGE_${mode.toUpperCase()} ${result.fileCount} files fingerprint=${result.fingerprint}`);
