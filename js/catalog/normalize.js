export function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function cardMatches(card, query) {
  if (!query) return true;
  const haystack = [
    card.dataset.name,
    card.dataset.family,
    card.dataset.category,
    card.dataset.material,
    card.textContent,
  ]
    .map(normalizeText)
    .join(" ");
  return haystack.includes(query);
}
