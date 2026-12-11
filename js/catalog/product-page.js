const gallery = document.querySelector("[data-product-gallery]");
if (!gallery) {
  /* not a product page */
} else {
  const images = gallery.querySelectorAll("[data-product-image]");
  const prev = gallery.querySelector("[data-gallery-prev]");
  const next = gallery.querySelector("[data-gallery-next]");
  const many = images.length > 1;
  [prev, next].forEach((button) => {
    if (!button) return;
    if (many) {
      button.removeAttribute("disabled");
    } else {
      button.setAttribute("disabled", "");
    }
  });
}
