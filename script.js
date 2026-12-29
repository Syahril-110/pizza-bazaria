// Ganti dengan nomor WhatsApp restoran (format 62...)
const WA = "6281200000000";

const pizzas = [
  { img: "keju", name: "Empat Keju", desc: "Mozzarella leleh berlapis dengan oregano.", price: 65000, type: "veg" },
  { img: "pesto", name: "Pesto Segar", desc: "Saus basil, tomat ceri, dan mozzarella lembut.", price: 75000, type: "veg" },
  { img: "pepperoni", name: "Pepperoni Klasik", desc: "Pepperoni renyah dengan sentuhan rosemary.", price: 85000, type: "daging" },
  { img: "alpukat", name: "Ayam Alpukat", desc: "Ayam, alpukat, arugula, dan saus herba.", price: 90000, type: "daging" },
  { img: "daging", name: "Kebab Jalapeño", desc: "Irisan daging, jagung manis, jalapeño, saus putih.", price: 95000, type: "daging" },
  { img: "supreme", name: "Meat Supreme", desc: "Pepperoni, sosis, jamur, paprika, dan zaitun.", price: 105000, type: "daging" },
];

const $ = s => document.querySelector(s);
const rupiah = n => "Rp" + n.toLocaleString("id-ID");
const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const cart = {};

function renderMenu(filter = "all") {
  $("#grid").innerHTML = pizzas
    .filter(p => filter === "all" || p.type === filter)
    .map(p => `<article class="card">
      <div class="pic"><img src="images/${p.img}.webp" alt="Pizza ${p.name}" loading="lazy"></div>
      <h3>${p.name}</h3><p>${p.desc}</p>
      <div class="price">${rupiah(p.price)}</div>
      <button class="btn add" data-name="${p.name}" data-price="${p.price}">+ Tambah</button>
    </article>`).join("");
}

function renderCart() {
  const list = Object.entries(cart);
  const total = list.reduce((t, [, i]) => t + i.price * i.qty, 0);
  $("#count").textContent = list.reduce((t, [, i]) => t + i.qty, 0);
  $("#total").textContent = rupiah(total);
  $("#items").innerHTML = list.length ? list.map(([name, i]) =>
    `<li><span>${name}<br><small>${rupiah(i.price)}</small></span>
     <span><button data-q="-1" data-n="${name}">−</button> ${i.qty} <button data-q="1" data-n="${name}">+</button></span></li>`
  ).join("") : "<li>Belum ada pizza. Pilih dari menu.</li>";
  if (list.length) {
    $("#order").href = waLink("Halo, saya ingin memesan:\n" +
      list.map(([n, i]) => `- ${n} x${i.qty}`).join("\n") + `\nTotal: ${rupiah(total)}`);
  } else $("#order").removeAttribute("href");
}

document.addEventListener("click", e => {
  const add = e.target.closest(".add");
  if (add) {
    const { name, price } = add.dataset;
    cart[name] ??= { price: +price, qty: 0 };
    cart[name].qty++;
    renderCart();
    $("#drawer").classList.add("open");
  }
  const q = e.target.closest("[data-q]");
  if (q) {
    const name = q.dataset.n;
    cart[name].qty += +q.dataset.q;
    if (cart[name].qty < 1) delete cart[name];
    renderCart();
  }
  const f = e.target.closest("[data-f]");
  if (f) {
    document.querySelectorAll("[data-f]").forEach(b => b.classList.toggle("on", b === f));
    renderMenu(f.dataset.f);
  }
});

$(".cart-btn").onclick = () => $("#drawer").classList.add("open");
$("#close").onclick = () => $("#drawer").classList.remove("open");
$(".burger").onclick = () => {
  const open = $(".links").classList.toggle("open");
  $(".burger").setAttribute("aria-expanded", open);
};
$(".links").onclick = e => {
  if (e.target.tagName !== "A") return;
  $(".links").classList.remove("open");
  document.querySelectorAll(".links a").forEach(a => a.classList.toggle("active", a === e.target));
};

$("#form").onsubmit = e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const text = `Halo, saya ${d.nama} ingin reservasi meja untuk ${d.tamu} orang pada ${d.tanggal} pukul ${d.jam}.`;
  $("#msg").textContent = text;
  $("#wa").href = waLink(text);
  $("#result").hidden = false;
};

renderMenu();
renderCart();
