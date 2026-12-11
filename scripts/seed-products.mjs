import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const PLACEHOLDER = {
  status: "placeholder",
  src: "assets/images/productos/pieza.placeholder.svg",
  avif: null,
  webp: null,
  width: 400,
  height: 400,
  role: "primary",
};

const rows = [
  ["anillo-flor-de-frailejon", "Anillo flor de frailejón", "flores-del-paramo", "anillos", "confirmed", 417568, 469177, "Plata ley 900 rodinada con piedra amatista.", "Una flor mineral sobre el páramo. La amatista concentra la primera luz.", "assets/images/hero/anillo-flor-de-frailejon.placeholder.svg"],
  ["anillo-flor-de-niebla", "Anillo flor de niebla", "flores-del-paramo", "anillos", "confirmed", 182307, 204839, null, null, null],
  ["anillo-petalo-de-alba", "Anillo pétalo de alba", "flores-del-paramo", "anillos", "confirmed", 181736, 204198, null, null, null],
  ["aretes-topitos-flor-de-alba", "Aretes topitos flor de alba", "jardin-en-las-manos", "aretes", "confirmed", 220557, 247817, null, null, null],
  ["aretes-espiral-de-agua", "Aretes espiral de agua", "jardin-en-las-manos", "aretes", "confirmed", 220557, 247817, null, null, null],
  ["candongas-espiral-de-agua-grande", "Candongas espiral de agua grande", "jardin-en-las-manos", "aretes", "confirmed", 276157, 310289, null, null, null],
  ["peces-corriente-de-montana", "Peces corriente de montaña", "agua-que-renueva", null, "pending_confirmation", 352044, 395555, null, null, null],
  ["peces-corriente-de-montana-dorados", "Peces corriente de montaña dorados", "agua-que-renueva", null, "pending_confirmation", 352044, 395555, null, null, null],
  ["dije-brisa-del-bosque", "Dije brisa del bosque", "hojas-que-despiertan", "dijes", "confirmed", 230674, 259185, null, null, null],
  ["hojas-monstera-dorada", "Hojas monstera dorada", "hojas-que-despiertan", null, "pending_confirmation", 352044, 395555, null, null, null],
  ["brazalete-jardin-de-plata", "Brazalete jardín de plata", "hojas-que-despiertan", "brazaletes", "confirmed", 619097, 695615, null, null, null],
  ["dije-sol-de-paramo", "Dije sol de páramo", "la-luz-del-sol", "dijes", "confirmed", 421132, 473182, null, null, null],
  ["dije-sol-de-sabana", "Dije sol de sabana", "la-luz-del-sol", "dijes", "confirmed", 421132, 473182, "Plata esterlina con baño de rodio dorado y piedra sol.", "Champaña y piedra sol. El metal recuerda el primer calor sobre la sabana.", "assets/images/hero/dije-sol-de-sabana.placeholder.svg"],
  ["dije-agata-de-niebla", "Dije ágata de niebla", "la-luna-que-permanece", "dijes", "confirmed", 439337, 493637, null, null, null],
  ["anillo-luna-llena", "Anillo luna llena", "la-luna-que-permanece", "anillos", "confirmed", 389642, 437800, "Plata ley 900 rodinada.", "Carbón y plata. La luna permanece cuando el sol aún no termina de nacer.", "assets/images/hero/anillo-luna-llena.placeholder.svg"],
  ["anillo-espejo-de-laguna", "Anillo espejo de laguna", "la-luna-que-permanece", "anillos", "confirmed", 406219, 456426, "Plata ley 900 rodinada con topacio azul.", "Agua quieta y plata. El topacio azul sostiene un espejo de alta montaña.", "assets/images/hero/anillo-espejo-de-laguna.placeholder.svg"],
  ["argolla-corteza-serena", "Argolla corteza serena", "la-forma-del-metal", "argollas", "confirmed", 268369, 301539, null, null, null],
  ["argolla-horizonte", "Argolla horizonte", "la-forma-del-metal", "argollas", "confirmed", 259103, 291127, null, null, null],
  ["anillo-corteza-y-brillo", "Anillo corteza y brillo", "la-forma-del-metal", "anillos", "confirmed", 181736, 204198, null, null, null],
  ["argolla-sendero-de-piedra", "Argolla sendero de piedra", "la-huella-de-las-manos", "argollas", "confirmed", 429785, 482905, null, null, null],
  ["argolla-surco-de-agua", "Argolla surco de agua", "la-huella-de-las-manos", "argollas", "confirmed", 200270, 225022, null, null, null],
  ["argolla-sendero-dorada", "Argolla sendero dorada", "la-huella-de-las-manos", "argollas", "confirmed", 429785, 482905, null, null, null],
];

const products = rows.map((row, index) => {
  const [id, name, familyId, categoryId, categoryStatus, launchPrice, regularPrice, material, description, image] = row;
  return {
    id,
    slug: id,
    sku: null,
    name,
    collectionId: "amanecer",
    familyId,
    categoryId,
    categoryStatus,
    description,
    descriptionStatus: description ? "documented_from_scene" : "pending_pdf_transcription",
    materials: material ? [material] : [],
    materialsStatus: material ? "documented_from_scene" : "pending_pdf_transcription",
    techniques: [],
    techniquesStatus: "pending_pdf_transcription",
    regularPrice,
    launchPrice,
    currency: "COP",
    priceKind: "documentary",
    arithmeticDifference: regularPrice - launchPrice,
    promotionStatus: "unconfirmed",
    promotionEndDate: null,
    promotionNote: "El catálogo menciona una promoción hasta el 31 de diciembre. El año y la vigencia no están confirmados.",
    availability: "unknown",
    sizes: [],
    images: [
      {
        ...PLACEHOLDER,
        src: image || PLACEHOLDER.src,
        alt: `Marcador visual de ${name}. NO PUBLICABLE. Fotografía real pendiente.`,
      },
    ],
    imageStatus: "placeholder",
    sourceReference: "docs/07_CATALOGO.md",
    relatedProductIds: [],
    publicationStatus: "prototype_not_publicable",
    catalogOrder: index + 1,
    consultReady: false,
  };
});

for (const product of products) {
  const familyPeers = products.filter((item) => item.familyId === product.familyId && item.id !== product.id);
  const categoryPeers = products.filter(
    (item) =>
      item.id !== product.id &&
      product.categoryStatus === "confirmed" &&
      item.categoryStatus === "confirmed" &&
      item.categoryId === product.categoryId &&
      !familyPeers.some((peer) => peer.id === item.id)
  );
  product.relatedProductIds = [...familyPeers, ...categoryPeers].slice(0, 3).map((item) => item.id);
}

const payload = {
  version: 1,
  collectionId: "amanecer",
  currency: "COP",
  priceDisclaimer:
    "Precios en COP según inventario documental de Amanecer. La vigencia de la tarifa de lanzamiento está pendiente de confirmación.",
  sourcePdfStatus: "missing",
  products,
};

fs.writeFileSync(path.join(root, "data", "products.json"), `${JSON.stringify(payload, null, 2)}\n`);
console.log(`Wrote ${products.length} products`);
