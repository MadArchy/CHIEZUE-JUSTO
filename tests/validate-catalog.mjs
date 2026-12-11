import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.CHIEZUE_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const pending = [];

const expectedPrices = {
  "anillo-flor-de-frailejon": [417568, 469177],
  "anillo-flor-de-niebla": [182307, 204839],
  "anillo-petalo-de-alba": [181736, 204198],
  "aretes-topitos-flor-de-alba": [220557, 247817],
  "aretes-espiral-de-agua": [220557, 247817],
  "candongas-espiral-de-agua-grande": [276157, 310289],
  "peces-corriente-de-montana": [352044, 395555],
  "peces-corriente-de-montana-dorados": [352044, 395555],
  "dije-brisa-del-bosque": [230674, 259185],
  "hojas-monstera-dorada": [352044, 395555],
  "brazalete-jardin-de-plata": [619097, 695615],
  "dije-sol-de-paramo": [421132, 473182],
  "dije-sol-de-sabana": [421132, 473182],
  "dije-agata-de-niebla": [439337, 493637],
  "anillo-luna-llena": [389642, 437800],
  "anillo-espejo-de-laguna": [406219, 456426],
  "argolla-corteza-serena": [268369, 301539],
  "argolla-horizonte": [259103, 291127],
  "anillo-corteza-y-brillo": [181736, 204198],
  "argolla-sendero-de-piedra": [429785, 482905],
  "argolla-surco-de-agua": [200270, 225022],
  "argolla-sendero-dorada": [429785, 482905],
};

const ambiguous = new Set([
  "peces-corriente-de-montana",
  "peces-corriente-de-montana-dorados",
  "hojas-monstera-dorada",
]);

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

const productsDoc = JSON.parse(read("data/products.json"));
const collectionsDoc = JSON.parse(read("data/collections.json"));
const scenesDoc = JSON.parse(read("data/scenes.json"));
const products = productsDoc.products || [];
const families = collectionsDoc.families || [];

if (products.length !== 22) errors.push(`products count ${products.length} != 22`);
if (families.length !== 8) errors.push(`families count ${families.length} != 8`);

const ids = products.map((item) => item.id);
const slugs = products.map((item) => item.slug);
if (new Set(ids).size !== ids.length) errors.push("duplicate product id");
if (new Set(slugs).size !== slugs.length) errors.push("duplicate slug");
if (new Set(families.map((item) => item.id)).size !== families.length) errors.push("duplicate family id");

const familyIds = new Set(families.map((item) => item.id));
const productIds = new Set(ids);

for (const product of products) {
  if (!familyIds.has(product.familyId)) errors.push(`${product.id}: unknown family`);
  if (product.currency !== "COP") errors.push(`${product.id}: currency`);
  const prices = expectedPrices[product.id];
  if (!prices) errors.push(`${product.id}: unexpected product`);
  else if (product.launchPrice !== prices[0] || product.regularPrice !== prices[1]) {
    errors.push(`${product.id}: price mismatch`);
  }
  if (product.promotionStatus !== "unconfirmed") errors.push(`${product.id}: promotionStatus`);
  if (ambiguous.has(product.id) && product.categoryStatus !== "pending_confirmation") {
    errors.push(`${product.id}: category should be pending`);
  }
  if (!ambiguous.has(product.id) && product.categoryStatus !== "confirmed") {
    errors.push(`${product.id}: category should be confirmed`);
  }
  const page = `productos/${product.slug}.html`;
  if (!exists(page)) errors.push(`missing page ${page}`);
  else {
    const html = read(page);
    if (!html.includes(`<h1>${product.name}</h1>`) && !html.includes(`<h1>${product.name.replaceAll("ó", "ó")}</h1>`)) {
      if (!html.includes(product.name)) errors.push(`${page}: name missing`);
    }
    if (!html.includes(`data-price-cop="${product.launchPrice}"`)) errors.push(`${page}: launch price`);
    if (!html.includes(`data-price-cop="${product.regularPrice}"`)) errors.push(`${page}: regular price`);
    if (!html.includes('data-placeholder="true"')) errors.push(`${page}: placeholder`);
    if (!html.includes('name="robots"') || !html.includes("noindex")) errors.push(`${page}: robots noindex`);
    for (const related of product.relatedProductIds) {
      if (!productIds.has(related)) errors.push(`${product.id}: related ${related}`);
    }
  }
  for (const image of product.images || []) {
    if (image.src && !exists(image.src)) {
      if (image.status !== "placeholder") errors.push(`${product.id}: missing asset ${image.src}`);
      else pending.push(`${product.id}: placeholder asset ${image.src}`);
    }
  }
}

const pageFiles = exists("productos")
  ? fs.readdirSync(path.join(root, "productos")).filter((name) => name.endsWith(".html"))
  : [];
if (pageFiles.length !== 22) errors.push(`product html count ${pageFiles.length} != 22`);
for (const file of pageFiles) {
  const slug = file.replace(/\.html$/, "");
  if (!slugs.includes(slug)) errors.push(`orphan page ${file}`);
}

if (!exists("joyeria.html") || !read("joyeria.html").includes("data-product-card")) {
  errors.push("joyeria.html missing catalog cards");
}
const joyeria = exists("joyeria.html") ? read("joyeria.html") : "";
for (const product of products) {
  if (!joyeria.includes(`data-product-id="${product.id}"`)) errors.push(`joyeria missing ${product.id}`);
  if (!joyeria.includes(`data-launch="${product.launchPrice}"`)) errors.push(`joyeria price ${product.id}`);
  if (!joyeria.includes(`data-regular="${product.regularPrice}"`)) errors.push(`joyeria regular ${product.id}`);
}

if (!exists("colecciones.html")) errors.push("colecciones.html missing");
else {
  const colecciones = read("colecciones.html");
  if ((colecciones.match(/class="family-block"/g) || []).length !== 8) errors.push("colecciones.html: 8 families");
  for (const product of products) {
    if (!colecciones.includes(`data-product-id="${product.id}"`)) errors.push(`colecciones missing ${product.id}`);
  }
}

const scenes = scenesDoc.scenes || [];
if (scenes.length !== 4) errors.push("scenes count");
const expectedSceneProducts = [
  "anillo-flor-de-frailejon",
  "anillo-espejo-de-laguna",
  "anillo-luna-llena",
  "dije-sol-de-sabana",
];
scenes.forEach((scene, index) => {
  if (!productIds.has(scene.productId)) errors.push(`scene ${scene.id}: invalid productId`);
  if (scene.productId !== expectedSceneProducts[index]) errors.push(`scene ${scene.id}: unexpected product`);
  const product = products.find((item) => item.id === scene.productId);
  if (product && scene.launchPriceCOP !== product.launchPrice) {
    errors.push(`scene ${scene.id}: launch diverges from products.json`);
  }
  if (product && scene.regularPriceCOP !== product.regularPrice) {
    errors.push(`scene ${scene.id}: regular diverges from products.json`);
  }
});

const index = read("index.html");
for (const id of expectedSceneProducts) {
  if (!index.includes(`productos/${id}.html`)) errors.push(`index missing link ${id}`);
}

if (errors.length) {
  console.error("CATALOG_VALIDATION FAIL\n" + errors.join("\n"));
  process.exit(1);
}

console.log("CATALOG_VALIDATION PASS");
if (pending.length) console.log(`pending_ok:\n${pending.join("\n")}`);
