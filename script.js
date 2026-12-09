/* THRONOUS – script v2.1
   - Tu número: edita WHATSAPP.
   - Catálogo: edita la lista PRODUCTOS (tipo, marca y, si quieres, tu propia foto en "img").
   - Para usar tus fotos: crea una carpeta "imagenes" junto a index.html, guarda ahí tus fotos
     y escribe el nombre en el campo img, por ejemplo: img: "playera-negra.jpg" */

const WHATSAPP = "523471116630"; // 52 (México) + tu número de 10 dígitos
const RUTA_IMG = "imagenes/";

const MARCAS = {
  "Gymshark": "#38e1ff",
  "YLA":      "#b388ff",
  "BTD":      "#7dffb2"
};

/* Prendas dibujadas (trazos propios). Cada una tiene su categoría y su nombre base. */
const PRENDAS = {
  playera:   { categoria: "Playeras",   nombre: "Playera deportiva",    d: ["M38 20 22 30 10 52l16 8 8-10v50h52V50l8 10 16-8-12-22-16-10Q60 36 38 20Z"] },
  sudadera:  { categoria: "Sudaderas",  nombre: "Sudadera con capucha", d: ["M40 18Q60 6 80 18l20 10 12 42-16 4-8-22v50H32V52l-8 22-16-4 12-42Z", "M44 18Q60 42 76 18", "M46 84h28"] },
  leggings:  { categoria: "Leggings",   nombre: "Leggings deportivos",  d: ["M36 12h48l6 32-12 64H64L60 56l-4 52H42L30 44Z", "M36 24h48"] },
  short:     { categoria: "Shorts",     nombre: "Short de entrenamiento", d: ["M34 22h52l8 58H64l-4-24-4 24H26Z", "M34 32h52"] },
  tank:      { categoria: "Tops",       nombre: "Tank top gym",         d: ["M42 14h8Q60 38 70 14h8l6 26-4 64H40l-4-64Z"] },
  gorra:     { categoria: "Accesorios", nombre: "Gorra deportiva",      d: ["M22 72Q24 36 60 34q36 2 38 38Z", "M98 72q16 2 18 8-24 4-46-4", "M60 34v38"] }
};

const PRODUCTOS = [
  { tipo: "playera",  marca: "Gymshark" },
  { tipo: "sudadera", marca: "Gymshark" },
  { tipo: "leggings", marca: "Gymshark" },
  { tipo: "short",    marca: "Gymshark" },
  { tipo: "tank",     marca: "YLA" },
  { tipo: "leggings", marca: "YLA" },
  { tipo: "playera",  marca: "YLA" },
  { tipo: "gorra",    marca: "YLA" },
  { tipo: "sudadera", marca: "BTD" },
  { tipo: "short",    marca: "BTD" },
  { tipo: "tank",     marca: "BTD" },
  { tipo: "playera",  marca: "BTD" }
  // Ejemplo con tu foto: { tipo: "playera", marca: "BTD", nombre: "Playera negra", img: "playera-negra.jpg" }
].map(p => ({ ...PRENDAS[p.tipo] && { categoria: PRENDAS[p.tipo].categoria, nombre: PRENDAS[p.tipo].nombre }, ...p }));

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- WhatsApp ---------- */
const waLink = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
function activarWhatsApp(raiz = document) {
  $$("[data-wa]", raiz).forEach(a => {
    a.href = waLink("Hola THRONOUS, quiero información sobre su ropa deportiva.");
    a.target = "_blank"; a.rel = "noopener";
  });
}

/* ---------- Dibujo de prendas ---------- */
function dibujo(tipo) {
  const trazos = PRENDAS[tipo].d.map(d => `<path d="${d}"/>`).join("");
  return `<svg class="garment" viewBox="0 0 120 120" aria-hidden="true">${trazos}</svg>`;
}
function visual(p) {
  return p.img
    ? `<img src="${RUTA_IMG}${p.img}" alt="${p.nombre} ${p.marca}" loading="lazy">`
    : dibujo(p.tipo);
}

/* ---------- Marcas ---------- */
function pintarMarcas() {
  const cont = $("#marcasGrid");
  cont.innerHTML = "";
  Object.entries(MARCAS).forEach(([marca, color], i) => {
    const n = PRODUCTOS.filter(p => p.marca === marca).length;
    const b = document.createElement("button");
    b.type = "button"; b.className = "brand-card reveal";
    b.style.setProperty("--c", color); b.style.setProperty("--d", `${i * 90}ms`);
    b.innerHTML = `<span class="brand-name">${marca.toUpperCase()}</span>
      <span class="brand-meta"><span>${n} prendas</span><b>Ver →</b></span>`;
    b.addEventListener("click", () => {
      marcaSel = marca; catSel = "Todas";
      pintarFiltros(); pintarProductos();
      $("#catalogo").scrollIntoView({ behavior: reducido ? "auto" : "smooth" });
    });
    cont.appendChild(b);
    reducido ? b.classList.add("in") : revelar.observe(b);
  });
}

/* ---------- Catálogo ---------- */
let catSel = "Todas", marcaSel = "Todas";

function chips(contenedor, valores, actual, alElegir) {
  contenedor.innerHTML = "";
  valores.forEach(v => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = v;
    b.setAttribute("aria-pressed", String(v === actual));
    b.addEventListener("click", () => alElegir(v));
    contenedor.appendChild(b);
  });
}

function pintarFiltros() {
  const cats = ["Todas", ...new Set(PRODUCTOS.map(p => p.categoria))];
  const marcas = ["Todas", ...Object.keys(MARCAS)];
  chips($("#filtroCategoria"), cats, catSel, v => { catSel = v; pintarFiltros(); pintarProductos(); });
  chips($("#filtroMarca"), marcas, marcaSel, v => { marcaSel = v; pintarFiltros(); pintarProductos(); });
}

function pintarProductos() {
  const grid = $("#productos");
  const lista = PRODUCTOS.filter(p =>
    (catSel === "Todas" || p.categoria === catSel) && (marcaSel === "Todas" || p.marca === marcaSel));

  grid.innerHTML = "";
  lista.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "product";
    card.style.setProperty("--c", MARCAS[p.marca]);
    card.style.animationDelay = `${i * 60}ms`;
    card.innerHTML = `
      <button class="product-media" type="button" aria-label="Ver detalle de ${p.nombre} ${p.marca}">
        <span class="product-tag">${p.marca}</span>
        ${visual(p)}
      </button>
      <div class="product-body">
        <span class="product-brand">${p.marca}</span>
        <h3 class="product-name">${p.nombre}</h3>
        <button class="btn btn-solid" type="button">Ver y pedir</button>
      </div>`;
    $$("button", card).forEach(b => b.addEventListener("click", () => abrirDetalle(p)));
    const img = $("img", card);
    if (img) img.addEventListener("error", () => { img.outerHTML = dibujo(p.tipo); });
    grid.appendChild(card);
  });

  activarEfectosTarjeta();
  $("#vacio").hidden = lista.length > 0;
  $("#conteo").textContent = lista.length === 1 ? "1 prenda" : `${lista.length} prendas`;
}

/* Inclinación 3D y luz que sigue al mouse en cada tarjeta */
function activarEfectosTarjeta() {
  if (reducido || matchMedia("(hover: none)").matches) return;
  $$(".product").forEach(c => {
    c.addEventListener("mousemove", e => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", `${(x - 0.5) * 8}deg`);
      c.style.setProperty("--rx", `${-(y - 0.5) * 8}deg`);
      c.style.setProperty("--sx", `${x * 100}%`);
      c.style.setProperty("--sy", `${y * 100}%`);
    });
    c.addEventListener("mouseleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
  });
}

/* ---------- Ventana de detalle ---------- */
const dlg = $("#detalle");
let prodActual = null, tallaActual = "M";

function actualizarPedido() {
  const p = prodActual;
  $("#detalleWa").href = waLink(`Hola THRONOUS, me interesa: ${p.nombre} (${p.marca}), talla ${tallaActual}. ¿Está disponible?`);
}
function abrirDetalle(p) {
  prodActual = p;
  const tallas = p.tipo === "gorra" ? ["Única"] : ["S", "M", "L", "XL"];
  tallaActual = tallas.includes("M") ? "M" : tallas[0];
  $("#detalleVista").style.setProperty("--c", MARCAS[p.marca]);
  $("#detalleVista").innerHTML = visual(p);
  $("#detalleMarca").textContent = p.marca;
  $("#detalleNombre").textContent = p.nombre;
  const pintarTallas = () => chips($("#detalleTallas"), tallas, tallaActual, v => { tallaActual = v; pintarTallas(); actualizarPedido(); });
  pintarTallas(); actualizarPedido();
  const img = $("#detalleVista img");
  if (img) img.addEventListener("error", () => { img.outerHTML = dibujo(p.tipo); });
  dlg.showModal();
}
$$("[data-cerrar]", dlg).forEach(b => b.addEventListener("click", () => dlg.close()));
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

/* ---------- Menú móvil ---------- */
const menuBtn = $("#menuBtn"), nav = $("#nav");
menuBtn.addEventListener("click", () => {
  const abierto = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(abierto));
});
$$("#nav a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false");
}));

/* ---------- Preguntas frecuentes ---------- */
$$(".faq-q").forEach(q => q.addEventListener("click", () => {
  const item = q.closest(".faq-item");
  const abrir = !item.classList.contains("open");
  $$(".faq-item.open").forEach(o => { o.classList.remove("open"); $(".faq-q", o).setAttribute("aria-expanded", "false"); });
  if (abrir) { item.classList.add("open"); q.setAttribute("aria-expanded", "true"); }
}));

/* ---------- Formulario (envía el mensaje por WhatsApp) ---------- */
const form = $("#formContacto");
const campos = { nombre: $("#nombre"), correo: $("#correo"), mensaje: $("#mensaje") };
function error(campo, msg) {
  $(`#err-${campo}`).textContent = msg;
  campos[campo].setAttribute("aria-invalid", msg ? "true" : "false");
  return !msg;
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const nombre = campos.nombre.value.trim(), correo = campos.correo.value.trim(), mensaje = campos.mensaje.value.trim();
  const a = error("nombre", nombre.length < 2 ? "Escribe tu nombre." : "");
  const b = error("correo", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ? "" : "Escribe un correo válido.");
  const c = error("mensaje", mensaje.length < 5 ? "Cuéntanos qué necesitas." : "");
  if (!(a && b && c)) return;
  window.open(waLink(`Hola THRONOUS, soy ${nombre} (${correo}). ${mensaje}`), "_blank", "noopener");
  const ok = $("#formOk");
  ok.hidden = false;
  ok.textContent = `Gracias, ${nombre}. Abrimos WhatsApp con tu mensaje para que lo envíes.`;
  form.reset();
});

/* ---------- Efectos ---------- */
const header = $("#header"), progreso = $("#progress");
function alScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progreso.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
  header.classList.toggle("scrolled", scrollY > 10);
}
addEventListener("scroll", alScroll, { passive: true });
alScroll();

const luz = $("#cursorGlow");
addEventListener("pointermove", e => {
  luz.style.setProperty("--mx", `${e.clientX}px`);
  luz.style.setProperty("--my", `${e.clientY}px`);
}, { passive: true });

const revelar = new IntersectionObserver((entradas, obs) => {
  entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); } });
}, { threshold: 0.12 });
$$(".benefits .reveal").forEach((el, i) => el.style.setProperty("--d", `${(i % 4) * 90}ms`));
$$(".reveal").forEach(el => reducido ? el.classList.add("in") : revelar.observe(el));

function contar(el, meta, sufijo = "") {
  if (reducido) { el.textContent = meta + sufijo; return; }
  const t0 = performance.now(), dur = 1400;
  (function paso(t) {
    const k = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(meta * (1 - Math.pow(1 - k, 3))) + sufijo;
    if (k < 1) requestAnimationFrame(paso);
  })(t0);
}
setTimeout(() => {
  $$("[data-count]").forEach(el => contar(el, +el.dataset.count, el.dataset.suffix || ""));
  const n = $("[data-count-products]"); if (n) contar(n, PRODUCTOS.length);
}, 500);

/* Red de partículas del inicio */
function particulas() {
  const c = $("#particulas");
  if (!c || reducido) return;
  const ctx = c.getContext("2d");
  let w, h, pts = [];
  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.clientWidth; h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (w * h) / 18000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  }
  medir(); addEventListener("resize", medir);
  (function cuadro() {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.fillStyle = "rgba(56,225,255,.75)"; ctx.fillRect(p.x, p.y, 1.6, 1.6);
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(77,124,255,${0.22 * (1 - d / 130)})`;
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
      }
    }
    requestAnimationFrame(cuadro);
  })();
}

/* ---------- Inicio ---------- */
$("#anio").textContent = new Date().getFullYear();
activarWhatsApp();
pintarFiltros();
pintarProductos();
pintarMarcas();
particulas();
