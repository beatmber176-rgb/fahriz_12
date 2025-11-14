/* ===============================
   SHOELY — JAVASCRIPT CLEAN RESET
   =============================== */

// =======================
// PRODUK CONTOH
// =======================
const PRODUCTS = [
  { id: 1, title: "Runner Pro X", price: 148653, img: "img/foto2.jpg", rating: 4.7 },
  { id: 2, title: "Street Sneak", price: 150890, img: "img/foto3.jpg", rating: 4.4 },
  { id: 3, title: "Classic Leather", price: 829000, img: "img/foto4.jpg", rating: 4.8 },
  { id: 4, title: "Trail Master", price: 829000, img: "img/foto5.jpg", rating: 4.3 },
  { id: 5, title: "Minimal Slip", price: 499000, img: "img/foto6.jpg", rating: 4.1 },
  { id: 6, title: "Urban Flex", price: 499000, img: "img/foto7.jpg", rating: 4.5 }
];

function formatRupiah(value){
  return new Intl.NumberFormat('id-ID', { 
    style: 'currency', currency: 'IDR', maximumFractionDigits:0 
  }).format(value);
}

// =======================
// RENDER PRODUK
// =======================
function renderProducts(list){
  const grid = document.getElementById("productsGrid");
  grid.innerHTML = "";

  list.forEach(p => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <a class="product-thumb" href="#">
        <img src="${p.img}" alt="${p.title}">
      </a>
      <div>
        <div class="product-meta">
          <div>
            <div class="product-title">${p.title}</div>
            <div class="product-sub muted">Rating: ${p.rating} ★</div>
          </div>
          <div class="product-price">${formatRupiah(p.price)}</div>
        </div>
        <div class="product-actions">
          <button class="btn btn-buy" data-id="${p.id}">Tambah ke Keranjang</button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  grid.querySelectorAll(".btn-buy").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(Number(btn.dataset.id));
    });
  });
}

// =======================
// CART SYSTEM
// =======================
const Cart = {
  items: JSON.parse(localStorage.getItem("shoely_cart") || "[]"),

  save(){
    localStorage.setItem("shoely_cart", JSON.stringify(this.items));
    updateCartUI();
    },

  add(id){
    const found = this.items.find(i => i.id === id);
    if(found) found.qty++;
    else this.items.push({ id, qty: 1 });
    this.save();
  },

  remove(id){
    this.items = this.items.filter(i => i.id !== id);
    this.save();
  },

  clear(){
    this.items = [];
    this.save();
  },

  totalCount(){
    return this.items.reduce((t,i) => t + i.qty, 0);
  },

  totalPrice(){
    return this.items.reduce((sum,i)=>{
      const prod = PRODUCTS.find(p => p.id === i.id);
      return sum + (prod.price * i.qty);
    },0);
  },

  detailed(){
    return this.items.map(i => ({
      ...PRODUCTS.find(p => p.id === i.id),
      qty: i.qty
    }));
  }
};

function addToCart(id){
  Cart.add(id);
  toast("Produk ditambahkan");
}

function updateCartUI(){
  document.getElementById("cartCount").textContent = Cart.totalCount();

  const wrap = document.getElementById("cartItems");
  wrap.innerHTML = "";

  if(Cart.items.length === 0){
    wrap.innerHTML = `<p class="empty">Keranjang kosong.</p>`;
  } else {
    Cart.detailed().forEach(it => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <img src="${it.img}">
        <div class="meta">
          <strong>${it.title}</strong>
          <div class="muted">${formatRupiah(it.price)} × ${it.qty}</div>
        </div>
        <div style="text-align:right">
          <b>${formatRupiah(it.price * it.qty)}</b>
          <button class="btn" data-remove="${it.id}">Hapus</button>
        </div>
      `;
      wrap.appendChild(row);
    });

    wrap.querySelectorAll("[data-remove]").forEach(btn => {
      btn.addEventListener("click", ()=>{
        Cart.remove(Number(btn.dataset.remove));
      });
    });
  }

  document.getElementById("cartTotal").textContent = formatRupiah(Cart.totalPrice());
}

// =======================
// SMALL TOAST
// =======================
function toast(msg){
  const t = document.createElement("div");
  t.textContent = msg;
  t.style = `
    position:fixed;right:20px;bottom:20px;
    background:var(--card);padding:10px 14px;border-radius:10px;
    box-shadow:var(--shadow);z-index:9999;
  `;
  document.body.appendChild(t);
  setTimeout(()=> t.style.opacity = "0.01", 1200);
  setTimeout(()=> t.remove(), 1500);
}

// =======================
// DROPDOWN MENU
// =======================
document.querySelectorAll(".dropdown-btn").forEach(btn => {
  btn.addEventListener("click", function(e){
    e.preventDefault();
    e.stopPropagation();

    const parent = this.parentElement;

    document.querySelectorAll(".has-dropdown").forEach(item => {
      if(item !== parent) item.classList.remove("active");
    });

    parent.classList.toggle("active");
  });
});

document.addEventListener("click", function(e){
  if(!e.target.closest(".nav-menu")){
    document.querySelectorAll(".has-dropdown").forEach(item => {
      item.classList.remove("active");
    });
  }
});

// =======================
// SEARCH FILTER
// =======================
document.getElementById("search").addEventListener("input", e => {
  const q = e.target.value.toLowerCase();
  if(!q) renderProducts(PRODUCTS);
  else renderProducts(PRODUCTS.filter(p => p.title.toLowerCase().includes(q)));
});

// =======================
// INIT
// =======================
renderProducts(PRODUCTS);
updateCartUI();
document.getElementById("year").textContent = new Date().getFullYear();

/* ===========================
   MODE GELAP — FIXED VERSION
   =========================== */
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme){
  if(theme === "dark"){
    document.body.classList.add("dark");
  } else {
    document.body.classList.remove("dark");
  }
  localStorage.setItem("shoely_theme", theme);
}

themeToggle.addEventListener("click", () => {
  const current = localStorage.getItem("shoely_theme") || "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

// Load theme saat halaman dibuka
applyTheme(localStorage.getItem("shoely_theme") || "light");

/* ===========================
   CART DIALOG
   =========================== */
const cartBtn = document.getElementById("cartBtn");
const cartDialog = document.getElementById("cartDialog");
const closeCart = document.getElementById("closeCart");
const checkoutBtn = document.getElementById("checkoutBtn");

cartBtn.addEventListener("click", () => {
  updateCartUI();
  cartDialog.showModal();
});

closeCart.addEventListener("click", () => {
  cartDialog.close();
});

checkoutBtn.addEventListener("click", () => {
  if (Cart.items.length === 0) {
    toast("Keranjang kosong!");
    return;
  }
  toast("Checkout berhasil (simulasi)");
  Cart.clear();
  cartDialog.close();
});

