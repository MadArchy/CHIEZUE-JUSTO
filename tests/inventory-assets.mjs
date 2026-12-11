import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function sha256File(abs) {
  return crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex");
}

const expected = [
  { id: "AST-01", rel: "referencias/catalogo-amanecer.pdf", format: "pdf", rights: "no documentados en workspace", approval: "PENDING", provenance: "ASSET-MANIFEST AST-01" },
  { id: "AST-02", rel: "referencias/diseno-aprobado.png", format: "png", rights: "no documentados en workspace", approval: "PENDING", provenance: "ASSET-MANIFEST AST-02" },
  { id: "AST-03a", rel: "referencias/video-referencia-01.mp4", format: "mp4", rights: "no documentados en workspace", approval: "PENDING", provenance: "ASSET-MANIFEST AST-03" },
  { id: "AST-03b", rel: "referencias/video-referencia-02.mp4", format: "mp4", rights: "no documentados en workspace", approval: "PENDING", provenance: "ASSET-MANIFEST AST-03" },
  { id: "AST-04", rel: "assets/icons/logo-chiezue.svg", format: "svg", rights: "oficial pendiente", approval: "PENDING", provenance: "ASSET-MANIFEST AST-04" },
  { id: "AST-04p", rel: "assets/icons/logo-chiezue.placeholder.svg", format: "svg", rights: "marcador NO PUBLICABLE", approval: "NOT_FOR_PRODUCTION", provenance: "placeholder de prototipo" },
];

const assets = expected.map((item) => {
  const abs = path.join(root, item.rel);
  const exists = fs.existsSync(abs);
  let size = 0;
  let sha = null;
  if (exists) {
    size = fs.statSync(abs).size;
    sha = sha256File(abs);
  }
  return { ...item, exists, path: item.rel, bytes: size, sha256: sha, status: exists ? (item.approval === "NOT_FOR_PRODUCTION" ? "PLACEHOLDER_PRESENT" : "PRESENT") : "ABSENT" };
});

const placeholderImages = [];
function walk(rel) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) return;
  for (const child of fs.readdirSync(abs, { withFileTypes: true })) {
    const next = path.posix.join(rel.replaceAll("\\", "/"), child.name);
    if (child.isDirectory()) walk(next);
    else if (/\.(svg|png|jpe?g|webp|avif)$/i.test(child.name)) {
      const full = path.join(root, next);
      placeholderImages.push({
        path: next,
        bytes: fs.statSync(full).size,
        sha256: sha256File(full),
        placeholder: child.name.includes("placeholder") || next.includes("placeholder"),
      });
    }
  }
}
walk("assets");

const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const officialPhotos = products.filter((p) => p.imageStatus !== "placeholder").length;

const report = {
  generated: new Date().toISOString(),
  referenciasDirectory: fs.existsSync(path.join(root, "referencias")),
  ORIGINAL_SOURCE_VERIFICATION: "NOT_VERIFIABLE",
  VISUAL_REFERENCE_FIDELITY: "NOT_VERIFIABLE",
  VISUAL_APPROVAL: "PENDING_HUMAN_REVIEW",
  ASSET_COMPLETENESS_STATUS: "INCOMPLETE",
  expected,
  assets,
  placeholderImages,
  productImageStatus: {
    total: products.length,
    placeholder: products.length - officialPhotos,
    official: officialPhotos,
  },
  limitation: "No se encontraron PDF, videos ni fotografías oficiales en ubicaciones autorizadas del workspace. No se descargaron archivos externos.",
};

const out = path.join(root, "evidence", "chz-07");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "asset-inventory.json"), JSON.stringify(report, null, 2));
console.log(`ASSET_INVENTORY placeholders=${placeholderImages.filter((i) => i.placeholder).length} officialPhotos=${officialPhotos} referencias=${report.referenciasDirectory}`);
