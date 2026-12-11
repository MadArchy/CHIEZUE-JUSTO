export async function hydrateScenesFromProducts(scenes) {
  try {
    const response = await fetch("data/products.json", { cache: "no-cache" });
    if (!response.ok) return scenes;
    const payload = await response.json();
    const byId = new Map((payload.products || []).map((item) => [item.id, item]));
    return scenes.map((scene) => {
      const product = byId.get(scene.productId);
      if (!product) {
        return { ...scene, productHref: `productos/${scene.productId}.html` };
      }
      return {
        ...scene,
        name: product.name,
        material: product.materials?.[0] || scene.material,
        description: product.description || scene.description,
        launchPriceCOP: product.launchPrice,
        regularPriceCOP: product.regularPrice,
        productHref: `productos/${product.slug}.html`,
      };
    });
  } catch {
    return scenes.map((scene) => ({
      ...scene,
      productHref: scene.productHref || `productos/${scene.productId}.html`,
    }));
  }
}
