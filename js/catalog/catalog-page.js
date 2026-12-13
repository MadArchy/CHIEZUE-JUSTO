import { normalizeText, cardMatches } from "./normalize.js";

const form = document.querySelector("[data-catalog-form]");
const grid = document.querySelector("[data-catalog-grid]");
if (!form || !grid) {
  /* catalog controls are optional on other pages */
} else {
  const search = form.querySelector("[data-catalog-search]");
  const family = form.querySelector("[data-catalog-family]");
  const category = form.querySelector("[data-catalog-category]");
  const material = form.querySelector("[data-catalog-material]");
  const min = form.querySelector("[data-catalog-min]");
  const max = form.querySelector("[data-catalog-max]");
  const sort = form.querySelector("[data-catalog-sort]");
  const count = document.querySelector("[data-catalog-count]");
  const empty = document.querySelector("[data-catalog-empty]");
  const cards = [...grid.querySelectorAll("[data-product-card]")];
  const familyLinks = [...document.querySelectorAll(".family-nav a")];

  const searchField = search?.closest(".field");
  searchField?.classList.add("field--search");
  const filterToggle = document.createElement("button");
  filterToggle.type = "button";
  filterToggle.className = "btn btn--ghost catalog-filter-toggle";
  filterToggle.setAttribute("aria-expanded", "false");
  filterToggle.textContent = "Filtros y orden";
  if (searchField) {
    searchField.insertAdjacentElement("afterend", filterToggle);
  }
  form.classList.add("is-mobile-collapsed");
  filterToggle.addEventListener("click", () => {
    const collapsed = form.classList.toggle("is-mobile-collapsed");
    filterToggle.setAttribute("aria-expanded", String(!collapsed));
  });

  function syncFilterToggleLabel() {
    let activeCount = 0;
    if (family.value) activeCount += 1;
    if (category.value) activeCount += 1;
    if (material.value) activeCount += 1;
    if (min.value) activeCount += 1;
    if (max.value) activeCount += 1;
    if (sort.value && sort.value !== "original") activeCount += 1;
    filterToggle.textContent = activeCount > 0 ? `Filtros y orden (${activeCount})` : "Filtros y orden";
    familyLinks.forEach((link) => {
      const linkFamily = new URL(link.href, window.location.href).searchParams.get("family") || "";
      link.classList.toggle("is-active", Boolean(family.value) && linkFamily === family.value);
    });
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("family")) family.value = params.get("family");
  if (params.get("category")) category.value = params.get("category");
  if (params.get("q")) search.value = params.get("q");

  function apply() {
    const query = normalizeText(search.value);
    const familyValue = family.value;
    const categoryValue = category.value;
    const materialValue = normalizeText(material.value);
    const minValue = Number(min.value);
    const maxValue = Number(max.value);

    let visible = cards.filter((card) => {
      if (!cardMatches(card, query)) return false;
      if (familyValue && card.dataset.family !== familyValue) return false;
      if (categoryValue && card.dataset.category !== categoryValue) return false;
      if (materialValue && !normalizeText(card.dataset.material).includes(materialValue)) return false;
      const price = Number(card.dataset.launch);
      if (Number.isFinite(minValue) && min.value !== "" && price < minValue) return false;
      if (Number.isFinite(maxValue) && max.value !== "" && price > maxValue) return false;
      return true;
    });

    const mode = sort.value;
    visible = [...visible].sort((a, b) => {
      if (mode === "price-asc") return Number(a.dataset.launch) - Number(b.dataset.launch);
      if (mode === "price-desc") return Number(b.dataset.launch) - Number(a.dataset.launch);
      if (mode === "name") return a.dataset.name.localeCompare(b.dataset.name, "es");
      return Number(a.dataset.order) - Number(b.dataset.order);
    });

    cards.forEach((card) => {
      card.hidden = true;
    });
    visible.forEach((card) => {
      card.hidden = false;
      grid.append(card);
    });

    if (count) count.textContent = `${visible.length} ${visible.length === 1 ? "pieza" : "piezas"}`;
    if (empty) empty.hidden = visible.length !== 0;
    syncFilterToggleLabel();
  }

  function resetAll() {
    form.reset();
    const url = new URL(window.location.href);
    ["q", "family", "category", "material", "min", "max", "sort"].forEach((key) => url.searchParams.delete(key));
    window.history.replaceState({}, "", url);
    apply();
  }

  form.addEventListener("input", apply);
  form.addEventListener("change", apply);
  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      const url = new URL(window.location.href);
      ["q", "family", "category", "material", "min", "max", "sort"].forEach((key) => url.searchParams.delete(key));
      window.history.replaceState({}, "", url);
      apply();
    }, 0);
  });
  document.querySelectorAll("[data-catalog-reset]").forEach((button) => {
    button.addEventListener("click", (event) => {
      if (button.type === "reset") return;
      event.preventDefault();
      resetAll();
    });
  });
  apply();
}
