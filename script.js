/***********************
 * Demo Product Catalog
 ***********************/
const products = [
  { id: 1,  name: "Nova X Smartphone", price: 299, category: "electronics", rating: 4.4, tags: ["android","phone"], img: "https://picsum.photos/id/1010/600/600", addedAt: "2025-07-01" },
  { id: 2,  name: "Aero ANC Headphones", price: 129, category: "electronics", rating: 4.6, tags: ["audio","wireless"], img: "https://picsum.photos/id/1062/600/600", addedAt: "2025-06-15" },
  { id: 3,  name: "Breeze Cotton T-shirt", price: 22, category: "fashion", rating: 4.2, tags: ["clothing","unisex"], img: "https://picsum.photos/id/1069/600/600", addedAt: "2025-05-20" },
  { id: 4,  name: "Stride Running Sneakers", price: 84, category: "fashion", rating: 4.5, tags: ["shoes","sport"], img: "https://picsum.photos/id/21/600/600", addedAt: "2025-08-01" },
  { id: 5,  name: "Nimbus 3-Seater Sofa", price: 540, category: "home", rating: 4.1, tags: ["furniture","living"], img: "https://picsum.photos/id/1084/600/600", addedAt: "2025-04-11" },
  { id: 6,  name: "Halo Bedside Lamp", price: 39, category: "home", rating: 4.3, tags: ["lighting","decor"], img: "https://picsum.photos/id/28/600/600", addedAt: "2025-03-28" },
  { id: 7,  name: "Aurora 4K TV 50\"", price: 449, category: "electronics", rating: 4.7, tags: ["tv","display"], img: "https://picsum.photos/id/1050/600/600", addedAt: "2025-07-18" },
  { id: 8,  name: "Canvas Tote Bag", price: 19, category: "fashion", rating: 4.0, tags: ["accessory","eco"], img: "https://picsum.photos/id/1070/600/600", addedAt: "2025-06-02" },
  { id: 9,  name: "Quartz Coffee Table", price: 260, category: "home", rating: 4.4, tags: ["table","living"], img: "https://picsum.photos/id/29/600/600", addedAt: "2025-05-08" },
  { id: 10, name: "Zen Wireless Charger", price: 28, category: "electronics", rating: 4.1, tags: ["charger","wireless"], img: "https://picsum.photos/id/1060/600/600", addedAt: "2025-07-28" },
  { id: 11, name: "Pulse Fitness Watch", price: 149, category: "electronics", rating: 4.3, tags: ["wearable","health"], img: "https://picsum.photos/id/1027/600/600", addedAt: "2025-08-05" },
  { id: 12, name: "Velvet Cushion Set", price: 32, category: "home", rating: 4.5, tags: ["decor","comfort"], img: "https://picsum.photos/id/1080/600/600", addedAt: "2025-06-29" }
];

// LocalStorage keys
const LS_KEYS = {
  CART: "se_cart",
  THEME: "se_theme",
  PROMO: "se_promo"
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/**************
 * Theme
 **************/
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}
function initTheme() {
  const saved = localStorage.getItem(LS_KEYS.THEME) || "light";
  applyTheme(saved);
  const btn = $("#theme-toggle");
  if (btn) btn.addEventListener("click", () => {
    const next = (document.documentElement.getAttribute("data-theme") === "light") ? "dark" : "light";
    applyTheme(next);
    localStorage.setItem(LS_KEYS.THEME, next);
  });
}

/***********************
 * Cart helpers
 ***********************/
function getCart() {
  try { return JSON.parse(localStorage.getItem(LS_KEYS.CART)) || []; }
  catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(LS_KEYS.CART, JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((n, item) => n + item.qty, 0);
  const el = $("#cart-count");
  if (el) el.textContent = count;
}
function addToCart(id) {
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === id);
  if (idx >= 0) cart[idx].qty += 1;
  else {
    const p = products.find(x => x.id === id);
    if (!p) return;
    cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 });
  }
  saveCart(cart);
  toast("Added to cart");
}
function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    const idx = cart.findIndex(i => i.id === id);
    cart.splice(idx, 1);
  }
  saveCart(cart);
  renderCheckout(); // noop on product page
}
function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  renderCheckout();
}

/***********************
 * Toast (tiny UX)
 ***********************/
let toastTimeout;
function toast(msg) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.style.position = "fixed";
    t.style.bottom = "20px";
    t.style.left = "50%";
    t.style.transform = "translateX(-50%)";
    t.style.padding = "10px 14px";
    t.style.borderRadius = "10px";
    t.style.background = "rgba(0,0,0,.7)";
    t.style.color = "#fff";
    t.style.zIndex = "999";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = "1";
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => t.style.opacity = "0", 1400);
}

/***********************
 * Product listing page
 ***********************/
const ALL_TAGS = Array.from(new Set(products.flatMap(p => p.tags))).sort();

function renderTagChips() {
  const group = $("#tag-group");
  if (!group) return;
  group.innerHTML = "";
  ALL_TAGS.forEach(tag => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.dataset.tag = tag;
    chip.textContent = tag;
    chip.addEventListener("click", () => {
      chip.classList.toggle("active");
      renderProducts();
    });
    group.appendChild(chip);
  });
}

function getFilters() {
  const category = $("#filter-category")?.value || "all";
  const priceMax = Number($("#price-range")?.value || 1000);
  const ratingMin = Number($("#rating-min")?.value || 0);
  const sort = $("#sort-products")?.value || "default";
  const search = ($("#search")?.value || "").trim();
  const activeTags = [...($$("#tag-group .chip.active") || [])].map(c => c.dataset.tag);
  return { category, priceMax, ratingMin, sort, search, activeTags };
}

function sortProducts(list, sortKey) {
  const by = {
    "price-asc": (a,b)=>a.price-b.price,
    "price-desc": (a,b)=>b.price-a.price,
    "rating-desc": (a,b)=>b.rating-a.rating,
    "name-asc": (a,b)=>a.name.localeCompare(b.name),
    "newest": (a,b)=> new Date(b.addedAt) - new Date(a.addedAt)
  }[sortKey];
  return by ? [...list].sort(by) : list;
}

function highlight(text, query) {
  if (!query) return text;
  const esc = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`(${esc})`, "ig"), "<span class='highlight'>$1</span>");
}

function renderProducts() {
  const listEl = $("#product-list");
  if (!listEl) return;

  const { category, priceMax, ratingMin, sort, search, activeTags } = getFilters();

  let result = products.filter(p =>
    (category === "all" || p.category === category) &&
    p.price <= priceMax &&
    p.rating >= ratingMin &&
    (activeTags.length === 0 || activeTags.every(t => p.tags.includes(t))) &&
    (search === "" || (p.name + " " + p.tags.join(" ")).toLowerCase().includes(search.toLowerCase()))
  );

  result = sortProducts(result, sort);
  $("#results-count").textContent = `${result.length} product${result.length === 1 ? "" : "s"}`;

  listEl.innerHTML = result.map(p => `
    <article class="product">
      <div class="img-wrap">
        <img src="${p.img}" alt="${p.name}"/>
      </div>
      <h3>${highlight(p.name, $("#search")?.value || "")}</h3>
      <div class="row">
        <span class="rating">★ ${p.rating.toFixed(1)}</span>
        <span class="price">$${p.price.toFixed(2)}</span>
      </div>
      <div class="tags">
        ${p.tags.map(t => `<span class="tag">${t}</span>`).join("")}
      </div>
      <button class="btn primary" onclick="addToCart(${p.id})">Add to Cart</button>
    </article>
  `).join("");
}

function initListingPage() {
  if (!$("#product-list")) return; // only on index
  renderTagChips();
  const maxPrice = Math.max(...products.map(p => p.price));
  const priceRange = $("#price-range");
  if (priceRange) {
    priceRange.max = Math.ceil(maxPrice / 10) * 10;
    priceRange.value = priceRange.max;
    const label = $("#price-label");
    const updatePriceLabel = () => label.textContent = `$${Number(priceRange.value).toFixed(0)}`;
    updatePriceLabel();
    priceRange.addEventListener("input", () => { updatePriceLabel(); renderProducts(); });
  }

  // Controls
  ["#filter-category", "#rating-min", "#sort-products"].forEach(sel => {
    const el = $(sel); if (el) el.addEventListener("change", renderProducts);
  });
  const clear = $("#clear-filters");
  if (clear) clear.addEventListener("click", () => {
    $("#filter-category").value = "all";
    $("#rating-min").value = "0";
    $("#sort-products").value = "default";
    $("#price-range").value = $("#price-range").max;
    $$("#tag-group .chip.active").forEach(c => c.classList.remove("active"));
    const s = $("#search"); if (s) s.value = "";
    $("#price-label").textContent = `$${Number($("#price-range").value).toFixed(0)}`;
    renderProducts();
  });

  // Debounced search
  const search = $("#search");
  if (search) {
    let t; search.addEventListener("input", () => {
      clearTimeout(t); t = setTimeout(renderProducts, 250);
    });
  }

  renderProducts();
}

/***********************
 * Checkout page
 ***********************/
function calcSubtotal(cart) {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}
function formatCurrency(n) { return `$${n.toFixed(2)}`; }

function renderCheckout() {
  const wrap = $("#cart-items");
  if (!wrap) return; // only on checkout page
  const cart = getCart();

  if (cart.length === 0) {
    wrap.innerHTML = `<p class="muted">Your cart is empty.</p>`;
  } else {
    wrap.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}">
        <div>
          <strong>${item.name}</strong>
          <div class="muted">Unit: ${formatCurrency(item.price)}</div>
          <div class="tags" style="margin-top:6px;">
            <span class="tag">In Stock</span>
          </div>
        </div>
        <div style="display:grid; gap:8px; justify-items:end;">
          <div class="qty">
            <button aria-label="decrease" onclick="changeQty(${item.id}, -1)">−</button>
            <span>${item.qty}</span>
            <button aria-label="increase" onclick="changeQty(${item.id}, 1)">+</button>
          </div>
          <div>${formatCurrency(item.price * item.qty)}</div>
          <button class="btn remove" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      </div>
    `).join("");
  }

  // Summary & totals
  const subtotal = calcSubtotal(cart);
  $("#sum-subtotal").textContent = formatCurrency(subtotal);

  const shipSel = $("#shipping");
  const ship = Number(shipSel?.value || 0);

  const promoCode = (localStorage.getItem(LS_KEYS.PROMO) || "").toUpperCase();
  const discount = promoCode === "SAVE10" ? Math.min(subtotal * 0.10, 1000) : 0;

  $("#sum-discount").textContent = `-${formatCurrency(discount)}`;
  $("#sum-total").textContent = formatCurrency(Math.max(subtotal - discount, 0) + ship);

  updateCartCount();
}

function initCheckoutPage() {
  if (!$("#checkout-form")) return; // only on checkout
  renderCheckout();

  $("#shipping").addEventListener("change", renderCheckout);
  $("#apply-promo").addEventListener("click", () => {
    const val = ($("#promo").value || "").trim().toUpperCase();
    if (!val) { localStorage.removeItem(LS_KEYS.PROMO); renderCheckout(); return; }
    if (val === "SAVE10") {
      localStorage.setItem(LS_KEYS.PROMO, val);
      toast("Promo applied: 10% off");
    } else {
      localStorage.removeItem(LS_KEYS.PROMO);
      toast("Invalid code");
    }
    renderCheckout();
  });

  $("#checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const cart = getCart();
    if (cart.length === 0) { toast("Your cart is empty"); return; }

    // Basic client-side validation is covered by required & patterns.
    // Simulate order success:
    localStorage.removeItem(LS_KEYS.CART);
    updateCartCount();
    $("#checkout-form").classList.add("hidden");
    $("#order-success").classList.remove("hidden");
  });
}

/***********************
 * Common init
 ***********************/
function initYear() {
  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
}
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initYear();
  updateCartCount();
  initListingPage();
  initCheckoutPage();
});
