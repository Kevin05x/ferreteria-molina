const TELEFONO = "51976110210";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const porId = new Map(PRODUCTOS.map(p => [p.id, p]));
const sinMov = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const normal = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const esc = t => t.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
/* Dentro de un visor (iframe) el navegador bloquea ventanas nuevas: ahí se muestra el mensaje con su enlace. */
function abrirWA(texto){
  const url = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(texto)}`;
  if (window.self === window.top) { window.open(url, "_blank", "noopener"); return; }
  $("#wa-texto").textContent = texto; $("#wa-enlace").href = url; $("#wa").showModal();
}
const PLURAL = {bolsa:"bolsas",varilla:"varillas",kilo:"kilos",ciento:"cientos",tubo:"tubos",unidad:"unidades",tarro:"tarros",rollo:"rollos","galón":"galones",balde:"baldes",pliego:"pliegos",juego:"juegos",plancha:"planchas",metro:"metros",par:"pares"};
const unidad = (p, n) => n === 1 ? p.u : PLURAL[p.u] || p.u;

/* ---------- estado de la lista (se guarda en este navegador) ---------- */
const lista = new Map();
try { JSON.parse(localStorage.getItem("molina-lista") || "[]").forEach(([id, n]) => porId.has(id) && lista.set(id, n)); } catch {}
const guardar = () => { try { localStorage.setItem("molina-lista", JSON.stringify([...lista])); } catch {} };

function fijar(id, n){
  n = Math.min(9999, Math.max(0, Math.floor(n) || 0));
  if (n) lista.set(id, n); else lista.delete(id);
  guardar(); pintarEstado(id);
}
function agregar(id, origen){
  const prod = porId.get(id);
  fijar(id, (lista.get(id) || 0) + 1);
  volar(prod, origen);
  toast(`En tu lista: ${lista.get(id)} ${unidad(prod, lista.get(id))} de ${prod.n}`);
}

/* ---------- animaciones ---------- */
function volar(prod, origen){
  const destino = $(".btn-lista");
  const golpe = () => $$("[data-contador]").forEach(el => { el.classList.remove("golpe"); void el.offsetWidth; el.classList.add("golpe"); });
  if (!origen || !destino || sinMov()) return golpe();
  const a = origen.getBoundingClientRect(), b = destino.getBoundingClientRect();
  const v = document.createElement("div");
  v.className = "vuelo"; v.innerHTML = dibujar(prod);
  v.style.left = `${a.left + a.width / 2 - 40}px`; v.style.top = `${a.top + a.height / 2 - 40}px`;
  document.body.append(v);
  const dx = b.right - 24 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  v.animate([
    {transform:"translate(0,0) scale(1.15) rotate(0)"},
    {transform:`translate(${dx * .45}px,${Math.min(0, dy) * .55 - 90}px) scale(.95) rotate(-18deg)`, offset:.45},
    {transform:`translate(${dx}px,${dy}px) scale(.2) rotate(20deg)`, opacity:.3}
  ], {duration:700, easing:"cubic-bezier(.45,.05,.35,1)"}).onfinish = () => { v.remove(); golpe(); };
}
let tToast;
function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("visible");
  clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove("visible"), 2400);
}

/* ---------- catálogo ---------- */
const rejilla = $("#rejilla");
rejilla.innerHTML = PRODUCTOS.map(p => `<li class="producto" data-id="${p.id}" data-c="${p.c}">
  <span class="vitrina">${dibujar(p)}</span><h3>${esc(p.n)}</h3><p>${p.m ? esc(p.m) + ", " : ""}por ${p.u}</p><div class="control"></div></li>`).join("");

const paso = (p, n) => `<div class="paso">
  <button type="button" data-delta="-1" aria-label="Quitar uno de ${esc(p.n)}">−</button>
  <input type="number" min="0" max="9999" value="${n}" inputmode="numeric" aria-label="Cantidad de ${esc(p.n)}">
  <button type="button" data-delta="1" aria-label="Sumar uno de ${esc(p.n)}">+</button></div>`;

function pintarControl(id){
  const li = $(`.producto[data-id="${id}"]`, rejilla); if (!li) return;
  const caja = $(".control", li), n = lista.get(id), p = porId.get(id);
  if (!n) caja.innerHTML = `<button type="button" class="btn" data-agregar aria-label="Agregar ${esc(p.n)}">Agregar</button>`;
  else if ($("input", caja)) $("input", caja).value = n;
  else caja.innerHTML = paso(p, n);
}

let categoria = "todo";
$("#filtros").innerHTML = [["todo", "Todo"], ...CATEGORIAS].map(([k, t]) => {
  const n = k === "todo" ? PRODUCTOS.length : PRODUCTOS.filter(p => p.c === k).length;
  return `<button type="button" data-cat="${k}" aria-pressed="${k === "todo"}">${t}<small>${n}</small></button>`;
}).join("");

function filtrar(animar = true){
  const q = normal($("#buscar").value.trim());
  const items = $$(".producto", rejilla);
  const antes = new Map(items.filter(el => !el.hidden).map(el => [el, el.getBoundingClientRect()]));
  let visibles = 0;
  items.forEach(el => {
    const p = porId.get(el.dataset.id);
    const cat = CATEGORIAS.find(c => c[0] === p.c)?.[1] || "";
    const ok = (categoria === "todo" || p.c === categoria) && q.split(/\s+/).every(w => normal(`${p.n} ${p.m} ${cat}`).includes(w));
    el.hidden = !ok; if (ok) visibles++;
  });
  $("#resultado").textContent = visibles === 1 ? "1 producto" : `${visibles} productos`;
  $("#vacio").hidden = visibles > 0;
  $("#vacio-texto").textContent = `“${$("#buscar").value.trim()}”`;
  if (!animar || sinMov()) return;
  let nuevos = 0;
  items.filter(el => !el.hidden).forEach(el => {          // las fichas se reacomodan, no saltan
    const de = antes.get(el), a = el.getBoundingClientRect();
    if (a.top > innerHeight + 200) return;
    if (de) el.animate([{transform:`translate(${de.left - a.left}px,${de.top - a.top}px)`}, {transform:"none"}], {duration:450, easing:"cubic-bezier(.16,1,.3,1)"});
    else el.animate([{opacity:0, transform:"scale(.9)"}, {opacity:1, transform:"none"}], {duration:350, delay:Math.min(nuevos++ * 30, 240), easing:"cubic-bezier(.16,1,.3,1)", fill:"backwards"});
  });
}
$("#filtros").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  categoria = b.dataset.cat;
  $$("#filtros button").forEach(x => x.setAttribute("aria-pressed", x === b));
  filtrar();
});
$("#buscar").addEventListener("input", () => filtrar());
$("#preguntar-vacio").addEventListener("click", () => abrirWA(`Hola, ¿tienen ${$("#buscar").value.trim()}?`));

/* botones de cantidad (catálogo y panel) */
function clicCantidad(e){
  const caja = e.target.closest("[data-id]"); if (!caja) return;
  const id = caja.dataset.id;
  if (e.target.closest("[data-agregar]")) { agregar(id, $(".vitrina", caja)); $(".control [data-delta='1']", caja)?.focus({preventScroll:true}); }
  const d = e.target.closest("[data-delta]");
  if (d) fijar(id, (lista.get(id) || 0) + Number(d.dataset.delta));
  if (e.target.closest(".quitar")) fijar(id, 0);
}
function cambioCantidad(e){
  const caja = e.target.closest("[data-id]");
  if (caja && e.target.matches("input[type=number]")) fijar(caja.dataset.id, Number(e.target.value));
}
[rejilla, $("#items")].forEach(el => { el.addEventListener("click", clicCantidad); el.addEventListener("change", cambioCantidad); });

/* ---------- pintar todo lo que depende de la lista ---------- */
function pintarEstado(cambiado){
  (cambiado ? [cambiado] : PRODUCTOS.map(p => p.id)).forEach(pintarControl);
  $$("[data-contador]").forEach(el => el.textContent = lista.size);
  $$(".pedir button").forEach(b => { const n = lista.get(b.dataset.id); b.classList.toggle("tiene", !!n); $("output", b).textContent = n || "+"; });
  $("#cierre").textContent = lista.size ? `Tu lista tiene ${lista.size} ${lista.size === 1 ? "producto" : "productos"}. Revísala y mándala; la tienda te responde con stock y precios.` : "Falta tu lista. Agrega lo que necesites y mándala; la tienda te responde con stock y precios.";
  pintarPanel();
}
function pintarPanel(){
  const ul = $("#items");
  const foco = document.activeElement && ul.contains(document.activeElement)
    ? [document.activeElement.closest("li").dataset.id, document.activeElement.dataset.delta] : null;
  ul.innerHTML = [...lista].map(([id, n]) => { const p = porId.get(id);
    return `<li data-id="${id}">${dibujar(p)}<span class="nombre">${esc(p.n)}</span>
      <span class="fila">${paso(p, n)}<span>${unidad(p, n)}</span><button type="button" class="enlace quitar">Quitar</button></span></li>`; }).join("");
  if (foco) $(`li[data-id="${foco[0]}"] ${foco[1] ? `[data-delta="${foco[1]}"]` : "input"}`, ul)?.focus();
  $("#lista-vacia").hidden = lista.size > 0;
  $("#enviar").disabled = $("#vaciar").hidden = false;
  $("#enviar").disabled = lista.size === 0;
  $("#vaciar").hidden = lista.size === 0;
}

/* ---------- panel ---------- */
const panel = $("#panel");
$$("[data-abrir-lista]").forEach(b => b.addEventListener("click", () => panel.showModal()));
function cerrarPanel(despues){
  const fin = () => { panel.classList.remove("saliendo"); panel.close(); despues?.(); };
  if (sinMov()) return fin();
  panel.classList.add("saliendo");
  panel.addEventListener("animationend", fin, {once:true});
}
$("[data-cerrar-lista]").addEventListener("click", () => cerrarPanel());
panel.addEventListener("cancel", e => { e.preventDefault(); cerrarPanel(); });
panel.addEventListener("click", e => { if (e.target === panel) cerrarPanel(); });
$("#ir-catalogo").addEventListener("click", () => cerrarPanel(() => $("#catalogo").scrollIntoView()));
$("#vaciar").addEventListener("click", () => { lista.clear(); guardar(); $$(".control", rejilla).forEach(c => c.innerHTML = ""); pintarEstado(); });
$("#form-lista").addEventListener("submit", e => {
  e.preventDefault();
  if (!lista.size) return;
  const f = new FormData(e.target), nombre = f.get("nombre").trim(), zona = f.get("zona").trim();
  const filas = [...lista].map(([id, n]) => { const p = porId.get(id); return `- ${n} ${unidad(p, n)}: ${p.n}${p.m ? ` (${p.m})` : ""}`; });
  abrirWA(`Hola, quiero cotizar esta lista:\n${filas.join("\n")}${nombre ? `\n\nSoy ${nombre}.` : ""}${zona ? `\nZona de la obra: ${zona}.` : ""}`);
});

$("#wa-cerrar").addEventListener("click", () => $("#wa").close());

/* ---------- formularios ---------- */
$("#form-pegar").addEventListener("submit", e => {
  e.preventDefault();
  const t = $("#texto-lista").value.trim();
  $("#aviso-pegar").textContent = t ? "" : "Escribe al menos un material antes de enviar.";
  if (t) abrirWA(`Hola, quiero cotizar esta lista:\n${t}`); else $("#texto-lista").focus();
});
$("#form-contacto").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, nombre = f.nombre.value.trim(), mensaje = f.mensaje.value.trim();
  const falta = !nombre ? "Escribe tu nombre." : !mensaje ? "Escribe tu mensaje." : !f.acepto.checked ? "Marca la casilla para aceptar el uso de tus datos." : "";
  $("#aviso-contacto").textContent = falta;
  if (!falta) abrirWA(`Hola, soy ${nombre}. ${mensaje}`);
});

/* ---------- la obra: una casa que se construye al bajar ---------- */
$$(".pedir").forEach(d => { d.innerHTML = d.dataset.ids.split(",").filter(id => porId.has(id)).map(id => { const p = porId.get(id);
  return `<button type="button" data-id="${id}" aria-label="Agregar ${esc(p.n)}">${dibujar(p)}<span>${esc(p.n)}</span><output>+</output></button>`; }).join("");
  d.addEventListener("click", e => { const b = e.target.closest("button"); if (b) agregar(b.dataset.id, $(".dibujo", b)); }); });

let casa = null;
const quitar3D = e => { console.warn("Sin escena 3D:", e.message); document.documentElement.classList.add("sin-3d"); };
Escena.iniciar($("#escena")).then(c => { casa = c; situar(); setTimeout(() => document.documentElement.classList.add("con-3d"), 60); }).catch(quitar3D);
const etapas = $$(".etapa"), marcas = $$("#avance a"), obra = $("#obra"), raiz = document.documentElement;
function situar(){
  const y = scrollY, vh = innerHeight; let i = 0, h = 0, t = 0;
  for (let k = 0; k < etapas.length; k++) {
    const ini = etapas[k].offsetTop, fin = ini + etapas[k].offsetHeight - vh;
    if (y < ini) break;
    i = k;
    if (y <= fin) { h = Math.min(1, (y - ini) / Math.max(1, (fin - ini) * .8)); }
    else { h = null; t = Math.min(1, (y - fin) / vh); }
  }
  casa?.ir(i, h, t);
  const fuera = y > obra.offsetHeight - vh * .05;
  casa?.visible(!fuera); raiz.classList.toggle("fuera", fuera);
  const cerca = h === null && t > .5 ? Math.min(i + 1, etapas.length - 1) : i;
  raiz.dataset.tinta = fuera || etapas[cerca].classList.contains("claro") ? "claro" : "oscuro";
  marcas.forEach((m, k) => { m.classList.toggle("puesto", k <= cerca); m.toggleAttribute("aria-current", k === cerca); });
}
addEventListener("scroll", situar, {passive:true}); addEventListener("resize", situar);

const calc = () => { const m = Number($("#metros").value), n = m * 39, c = Math.ceil(n / 100);
  $("#m2").textContent = m; $("#total-lad").textContent = n.toLocaleString("es-PE"); $("#metros").style.setProperty("--v", `${(m - 2) / 1.48}%`);
  $("#sumar-lad").textContent = `Poner ${c} ${c === 1 ? "ciento" : "cientos"} en mi lista`; return c; };
$("#metros").addEventListener("input", calc); calc();
$("#sumar-lad").addEventListener("click", e => { const c = calc(), p = porId.get("ladrillo-kk"); fijar(p.id, c); volar(p, e.currentTarget); toast(`En tu lista: ${c} ${unidad(p, c)} de ${p.n}`); });

$("#llave").addEventListener("click", e => { const b = e.currentTarget, on = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", on); $("#luz").classList.toggle("apagada", !on); $("#llave-estado").textContent = on ? "Encendida" : "Apagada"; casa?.luz(on); });

const COLORES = [["Turquesa","#19A79B","#FFC9D6"],["Mostaza","#EFA91F","#BFE3F5"],["Rosa","#EE6C8E","#CDEBD8"],["Celeste","#4E9BE8","#FFE08A"],["Blanco","#F7F5EF","#F39A7B"]];
$("#colores").innerHTML = COLORES.map(([n, c], i) => `<label title="${n}"><input type="radio" name="color" value="${i}" ${i ? "" : "checked"}><i style="--c:${c}"></i><span>${n}</span></label>`).join("");
$("#colores").addEventListener("change", e => { const [, c, f] = COLORES[e.target.value]; casa?.color(c, f); });
situar();

/* ---------- asistente de demostración (reglas fijas, no es IA) ---------- */
const chat = $("#chat"), msgs = $("#chat-msgs");
function decir(texto, yo, boton){
  const m = document.createElement("div");
  m.className = "msg" + (yo ? " yo" : ""); m.textContent = texto;
  if (boton) { const b = document.createElement("button"); b.type = "button"; b.textContent = boton[0]; b.onclick = boton[1]; m.append(b); }
  msgs.append(m); msgs.scrollTop = msgs.scrollHeight;
}
const porWA = q => ["Preguntar por WhatsApp", () => abrirWA(`Hola, tengo una consulta: ${q}`)];
function responder(q){
  const t = normal(q);
  if (/horario|hora|abren|cierran|atienden/.test(t)) return ["El horario todavía está por confirmar. Te lo dicen por WhatsApp.", porWA(q)];
  if (/donde|direccion|ubica|llegar/.test(t)) return ["Estamos en Prol. Revilla Pérez 583, a media cuadra de la Vía de Evitamiento Norte, Cajamarca."];
  if (/pago|yape|plin|efectivo|tarjeta/.test(t)) return ["Se paga con Yape, Plin o efectivo. Por otros medios, consulta por WhatsApp.", porWA(q)];
  const palabras = t.split(/[^a-z0-9]+/).filter(w => w.length > 3 && !["precio","cuanto","cuesta","tienen","venden","stock","para","quiero","necesito"].includes(w));
  const hallado = PRODUCTOS.find(p => palabras.some(w => normal(p.n).includes(w.replace(/(es|s)$/, ""))));
  if (hallado) return [`En el catálogo aparece “${hallado.n}”. El precio y el stock los confirma la tienda por WhatsApp.`, ["Agregar a mi lista", () => agregar(hallado.id)]];
  if (/precio|cuanto|cuesta|stock|hay|descuento/.test(t)) return ["Los precios y el stock los confirma la tienda por WhatsApp.", porWA(q)];
  return ["No tengo esa respuesta. La tienda te ayuda por WhatsApp.", porWA(q)];
}
function preguntar(q){ decir(q, true); setTimeout(() => { const [r, b] = responder(q); decir(r, false, b); }, sinMov() ? 0 : 350); }
function verChat(si){
  chat.hidden = !si; $("#chat-abrir").setAttribute("aria-expanded", si);
  if (si) { if (!msgs.children.length) decir("Hola. Puedo decirte dónde estamos, cómo pagar o buscar un producto."); $("#chat-texto").focus(); }
  else $("#chat-abrir").focus();
}
$("#chat-abrir").addEventListener("click", () => verChat(chat.hidden));
$("#chat-cerrar").addEventListener("click", () => verChat(false));
chat.addEventListener("keydown", e => { if (e.key === "Escape") verChat(false); });
$("#chat-rapidas").innerHTML = ["¿Dónde están?", "¿Cómo puedo pagar?", "¿Precio del cemento?"].map(t => `<button type="button">${t}</button>`).join("");
$("#chat-rapidas").addEventListener("click", e => { if (e.target.matches("button")) preguntar(e.target.textContent); });
$("#chat-form").addEventListener("submit", e => { e.preventDefault(); const i = $("#chat-texto"); if (i.value.trim()) preguntar(i.value.trim()); i.value = ""; });

pintarEstado();
filtrar(false);
