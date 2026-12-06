/* =========================================================
   FRESHWISE · Lógica de la app
   Los datos se guardan en el dispositivo con js/basedatos.js
   ========================================================= */
/* ================= CONFIGURACIÓN ================= */
const KEY = 'freshwise-v1';
const DIA = 86400000;
const CATS = {
  'Fruta':                      {dias:7,   ic:'🍎'},
  'Verdura y hortaliza':        {dias:5,   ic:'🥬'},
  'Carne, pollo y pescado':     {dias:2,   ic:'🍗'},
  'Lácteos':                    {dias:7,   ic:'🥛'},
  'Huevos':                     {dias:21,  ic:'🥚'},
  'Pan y panadería':            {dias:3,   ic:'🍞'},
  'Granos, pastas y empacados': {dias:90,  ic:'🥫'},
  'Congelados':                 {dias:120, ic:'🧊'},
  'Otros':                      {dias:5,   ic:'🛒'}
};
const UNIDADES = ['unidad','g','kg','ml','l','paquete','libra'];
const UBIC = ['Nevera','Despensa','Congelador','Ambiente'];

/* Planes (demo). Precios tomados de la membresía propuesta en el libro del proyecto. */
const PLANES = {
  gratis: {nombre:'Gratis', precio:0, periodo:'para siempre', productos:20, facturasMes:2, recetas:5,
           extras:['Inventario hasta 20 productos','2 facturas escaneadas al mes','5 recetas del Modo Salvavidas','Semáforo de frescura']},
  hogar:  {nombre:'Hogar', precio:14900, periodo:'mes', productos:Infinity, facturasMes:Infinity, recetas:Infinity,
           extras:['Productos ilimitados','Facturas ilimitadas con la cámara','Todas las recetas del Modo Salvavidas','Lista de compras inteligente','Alertas para consumir a tiempo']},
  anual:  {nombre:'Hogar Anual', precio:129000, periodo:'año', productos:Infinity, facturasMes:Infinity, recetas:Infinity,
           extras:['Todo lo del plan Hogar','Pagas 10,5 meses al año','Ahorras $49.800 frente al mensual','Prioridad en nuevas funciones']}
};

/* Recetas: palabras clave sin tildes y en singular. Los básicos se asumen en casa. */
const RECETAS = [
 {n:'Arepa con huevo', img:'arepa-con-huevo', t:15, basicos:'sal, aceite',
  ing:[['Huevos',['huevo']],['Arepa o maíz',['arepa','maiz']]],
  pasos:['Calienta la arepa en sartén con un chorrito de aceite, unos minutos por cada lado.','Fríe el huevo al gusto y sírvelo encima.']},
 {n:'Tortilla de papa y cebolla', img:'tortilla-de-papa', t:30, basicos:'sal, aceite',
  ing:[['Huevos',['huevo']],['Papa',['papa']],['Cebolla',['cebolla']]],
  pasos:['Pela la papa, córtala en rodajas finas y pica la cebolla.','Sofríe papa y cebolla a fuego medio hasta que estén blandas.','Bate los huevos, mezcla con las verduras y cuaja tapada a fuego bajo.']},
 {n:'Pollo salteado con verduras', img:'pollo-salteado', t:25, basicos:'sal, aceite, pimienta',
  ing:[['Pollo',['pollo']],['Cebolla',['cebolla']],['Tomate',['tomate']],['Pimentón',['pimenton','pimiento']],['Zanahoria',['zanahoria']]],
  pasos:['Corta el pollo en tiras y sazónalo.','Dóralo en sartén caliente y resérvalo.','Saltea cebolla, pimentón, zanahoria y tomate; vuelve a poner el pollo y cocina 3 minutos.']},
 {n:'Hogao casero', img:'hogao-casero', t:15, basicos:'sal, aceite',
  ing:[['Tomate',['tomate']],['Cebolla larga',['cebolla']],['Ajo',['ajo']]],
  pasos:['Pica finamente la cebolla, el tomate y el ajo.','Sofríe a fuego medio hasta que se forme una salsa espesa (unos 10 min).','Úsalo como base para huevos, arroz o frijoles.']},
 {n:'Revuelto de espinaca y tomate', img:'revuelto-espinaca-tomate', t:12, basicos:'sal, aceite',
  ing:[['Huevos',['huevo']],['Espinaca',['espinaca']],['Tomate',['tomate']]],
  pasos:['Pica el tomate y saltea la espinaca 1 minuto.','Agrega el tomate y luego los huevos batidos.','Revuelve a fuego bajo hasta que cuajen.']},
 {n:'Ensalada de frutas', img:'ensalada-de-frutas', t:10, basicos:'azúcar (opcional)',
  ing:[['Manzana',['manzana']],['Banano',['banano','guineo']],['Naranja',['naranja']],['Fresa',['fresa']],['Piña',['pina']]],
  pasos:['Pela y corta las frutas en cubos del mismo tamaño.','Mezcla todo y refrigera 10 minutos antes de servir.']},
 {n:'Batido de frutas con leche', img:'batido-de-frutas', t:5, basicos:'hielo (opcional)',
  ing:[['Leche',['leche']],['Banano',['banano','guineo']],['Mango',['mango']],['Fresa',['fresa']]],
  pasos:['Pon la leche y la fruta en la licuadora.','Licúa 30 segundos y sirve de inmediato.']},
 {n:'Avena con banano y leche', img:'avena-con-banano', t:10, basicos:'canela (opcional)',
  ing:[['Avena',['avena']],['Banano',['banano','guineo']],['Leche',['leche']]],
  pasos:['Calienta la leche y agrega la avena.','Cocina 5 minutos revolviendo; al final añade el banano en rodajas.']},
 {n:'Pan tostado con aguacate y huevo', img:'tostada-aguacate-huevo', t:12, basicos:'sal, pimienta',
  ing:[['Pan',['pan']],['Aguacate',['aguacate','palta']],['Huevos',['huevo']]],
  pasos:['Tuesta el pan.','Aplasta el aguacate sobre el pan y sazona.','Fríe el huevo y colócalo encima.']},
 {n:'Sopa de verduras', img:'sopa-de-verduras', t:40, basicos:'sal, agua',
  ing:[['Papa',['papa']],['Zanahoria',['zanahoria']],['Cebolla',['cebolla']],['Arveja',['arveja']]],
  pasos:['Pica papa, zanahoria y cebolla.','Hierve todo en 1,5 litros de agua con sal unos 25 minutos.','Sirve caliente.']},
 {n:'Pasta al tomate', img:'pasta-al-tomate', t:25, basicos:'sal, aceite',
  ing:[['Pasta',['pasta','espagueti','fideo']],['Tomate',['tomate']],['Cebolla',['cebolla']],['Ajo',['ajo']]],
  pasos:['Cocina la pasta en agua con sal.','Sofríe cebolla y ajo, agrega el tomate picado y cocina 10 minutos.','Mezcla con la pasta escurrida.']},
 {n:'Arroz con verduras', img:'arroz-con-verduras', t:30, basicos:'sal, aceite',
  ing:[['Arroz',['arroz']],['Zanahoria',['zanahoria']],['Arveja',['arveja']],['Cebolla',['cebolla']]],
  pasos:['Sofríe la cebolla y la zanahoria picadas.','Agrega el arroz lavado y dos tazas de agua por cada taza de arroz.','Incorpora las arvejas, tapa y cocina a fuego bajo 18 minutos.']},
 {n:'Pescado al limón al horno', img:'pescado-al-limon', t:30, basicos:'sal, pimienta, aceite',
  ing:[['Pescado',['pescado','tilapia','trucha']],['Limón',['limon']]],
  pasos:['Sazona el filete con sal, pimienta y jugo de limón.','Hornea a 200 °C de 12 a 15 minutos, hasta que se desmenuce.']},
 {n:'Ensalada de aguacate y tomate', img:'ensalada-aguacate-tomate', t:8, basicos:'sal, aceite',
  ing:[['Aguacate',['aguacate','palta']],['Tomate',['tomate']],['Cebolla',['cebolla']]],
  pasos:['Corta aguacate, tomate y cebolla en cubos pequeños.','Mezcla con sal, aceite y limón al gusto.']}
];

/* Palabras que sugieren la categoría de un producto leído de la factura */
const PISTAS = [
 [/tomate|cebolla|papa|zanahoria|lechuga|pepino|pimenton|espinaca|arveja|ajo|brocoli|calabac|repollo|verdura/, 'Verdura y hortaliza'],
 [/banano|manzana|naranja|aguacate|fresa|mango|pera|uva|limon|pina|maracuya|papaya|fruta/, 'Fruta'],
 [/pollo|carne|res|cerdo|pescado|tilapia|chorizo|salchich|jamon|mortadela/, 'Carne, pollo y pescado'],
 [/leche|queso|yogurt|yogur|mantequilla|crema/, 'Lácteos'],
 [/huevo/, 'Huevos'],
 [/\bpan\b|pandebono|croissant|galleta|tajado|arepa|almojabana|bunuelo/, 'Pan y panadería'],
 [/arroz|pasta|espagueti|fideo|lenteja|frijol|aceite|azucar|harina|avena|cafe|atun|sardina|sal\b/, 'Granos, pastas y empacados'],
 [/helado|congelad|hamburguesa/, 'Congelados']
];

/* ================= ESTADO ================= */
/* Los datos de cada usuario se guardan en la base de datos local (js/basedatos.js).
   En memoria se trabaja con "db"; guardar() lo escribe en IndexedDB. */
let db = {productos:[], compras:[], facturas:[], actividad:[], hogar:{nombre:'Mi hogar', miembros:[]}, ajustes:{amarillo:3, rojo:1}, plan:'gratis'};
let vista = 'ini', filtro = 'todos', busqueda = '', pendienteCompra = null, revision = null;

function vacio(){
  return {productos:[], compras:[], facturas:[], actividad:[], hogar:hogarInicial(), ajustes:{amarillo:3, rojo:1}, plan:'gratis'};
}
function hogarInicial(){
  return {nombre: sesion ? `Hogar de ${yo()}` : 'Mi hogar', miembros: sesion ? [{nombre: yo(), rol:'Administra el hogar'}] : []};
}
function normalizar(d){
  if(!d || !Array.isArray(d.productos)) return vacio();
  const hogar = d.hogar && Array.isArray(d.hogar.miembros) && d.hogar.miembros.length ? d.hogar : hogarInicial();
  const out = {
    productos: d.productos,
    compras: Array.isArray(d.compras) ? d.compras : [],
    facturas: Array.isArray(d.facturas) ? d.facturas : [],
    actividad: Array.isArray(d.actividad) ? d.actividad : [],
    hogar,
    ajustes: Object.assign({amarillo:3, rojo:1}, d.ajustes),
    plan: PLANES[d.plan] ? d.plan : 'gratis'
  };
  if(d.demo){ out.demo = true; out.demoBase = d.demoBase; }
  return out;
}

/* ================= HOGAR Y ACTIVIDAD ================= */
function yo(){ return sesion ? sesion.nombre.trim().split(/\s+/)[0] : 'Yo'; }
function miembros(){ return (db.hogar && db.hogar.miembros) || []; }
function variosMiembros(){ return miembros().length > 1; }
const COLORES = ['#0b5a37','#6aa51a','#d97b29','#3b7dd8','#b14d8e','#2a9d8f','#c0392b','#7a5cc4'];
function colorDe(nombre){
  let h = 0; for(const c of String(nombre)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORES[h % COLORES.length];
}
function avatar(nombre, cls){
  return `<span class="mini-av ${cls || ''}" style="background:${colorDe(nombre)}">${esc(String(nombre).charAt(0).toUpperCase())}</span>`;
}
/* Anota un movimiento en la actividad del hogar */
function anotar(ic, txt, quien){
  db.actividad.unshift({id: uid(), ts: new Date().toISOString(), quien: quien || yo(), ic, txt});
  db.actividad = db.actividad.slice(0, 80);
}
function hace(ts){
  const t = new Date(ts), min = Math.round((Date.now() - t) / 60000);
  if(min < 1) return 'ahora';
  if(min < 60) return `hace ${min} min`;
  const hoy0 = hoyDate(), d0 = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const dias = Math.round((hoy0 - d0) / DIA);
  const hora = t.toLocaleTimeString('es-CO', {hour:'numeric', minute:'2-digit'});
  if(dias <= 0) return `hoy, ${hora}`;
  if(dias === 1) return `ayer, ${hora}`;
  if(dias < 7) return `hace ${dias} días`;
  return t.toLocaleDateString('es-CO', {day:'numeric', month:'short'});
}
function filaActividad(a){
  return `<div class="act">${avatar(a.quien)}<div class="info"><p><b>${esc(a.quien)}</b> ${esc(a.txt)}</p><small>${a.ic} ${hace(a.ts)}</small></div></div>`;
}
function guardar(){
  if(!sesion) return;
  BD.guardarDatos(sesion.correo, db)
    .catch(() => toast('No se pudieron guardar los datos en este dispositivo'));
}

/* ================= UTILIDADES ================= */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const cop = n => '$' + Math.round(n).toLocaleString('es-CO');
function hoyDate(){ const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function iso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function aFecha(s){ const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); }
function sumar(s, n){ const d = aFecha(s); d.setDate(d.getDate()+n); return iso(d); }
function fmt(s){ return aFecha(s).toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric'}); }
function activos(){ return db.productos.filter(p => p.estado === 'activo'); }
function diasRestantes(p){ return Math.round((aFecha(p.fecha) - hoyDate()) / DIA); }
function mesActual(s){ return s.slice(0,7) === iso(hoyDate()).slice(0,7); }
function facturasEsteMes(){ return db.facturas.filter(f => mesActual(f.fecha)).length; }
function pagado(){ return db.plan !== 'gratis'; }
function plan(){ return PLANES[db.plan]; }

/* Semáforo: rojo = urgente (vence en <= días rojo o ya venció); amarillo = pronto; verde = bien */
function estado(p){
  const d = diasRestantes(p);
  let nivel = 'verde';
  if(d <= db.ajustes.rojo) nivel = 'rojo';
  else if(d <= db.ajustes.amarillo) nivel = 'amarillo';
  return {nivel, dias:d};
}
function txtDias(e){
  const d = e.dias;
  if(d < 0) return `vencido hace ${-d} día${-d===1?'':'s'}`;
  if(d === 0) return 'vence hoy';
  if(d === 1) return 'vence mañana';
  return `vence en ${d} días`;
}
function coincide(nombreProd, kw){
  return new RegExp('(^|\\s)' + kw + '(s|es)?(?=\\s|$)').test(norm(nombreProd));
}
function sugerencias(){
  const act = activos();
  const urg = act.filter(p => estado(p).nivel !== 'verde');
  const buscar = (lista, kws) => lista.find(p => kws.some(k => coincide(p.nombre, k)));
  return RECETAS.map(r => {
    const det = r.ing.map(([nombre, kws]) => ({nombre, prod: buscar(act, kws), urg: buscar(urg, kws)}));
    const hits = det.filter(d => d.prod).length;
    const urgentes = det.filter(d => d.urg);
    return {
      r,
      pct: Math.round(hits / det.length * 100),
      urgentes: urgentes.length,
      usa: urgentes.map(d => d.urg.nombre),
      faltan: det.filter(d => !d.prod).map(d => d.nombre)
    };
  }).filter(s => s.urgentes > 0).sort((a,b) => b.urgentes - a.urgentes || b.pct - a.pct);
}

/* Banner que muestra qué incluye cada plan en cada sección */
function bannerPlan(texto){
  if(pagado()) return '';
  return `<div class="banner"><p>🔒 <b>${texto}</b><br>Plan Hogar desde ${cop(PLANES.hogar.precio)}/mes</p>
          <button class="btn" data-act="verPlanes">Ver planes</button></div>`;
}
function candado(texto, contenido){
  return `<div class="bloq">${contenido}
    <div class="candado"><div style="font-size:30px">🔒</div><b>${texto}</b>
    <div class="meta">Plan Hogar · ${cop(PLANES.hogar.precio)}/mes o ${cop(PLANES.anual.precio)}/año</div>
    <button class="btn" data-act="verPlanes">Ver planes</button></div></div>`;
}

/* ================= VISTAS ================= */
let recFiltro = 'todas', recBusq = '';

function cabecera(kicker, titulo, derecha){
  return `<div class="pagehead"><div><div class="kicker">${esc(kicker)}</div><h1>${esc(titulo)}</h1></div>${derecha || ''}</div>`;
}
function resumenEstados(){
  const c = {rojo:0, amarillo:0, verde:0, vencidos:0};
  activos().forEach(p => { const e = estado(p); c[e.nivel]++; if(e.dias < 0) c.vencidos++; });
  return c;
}
function icono(p){ return (CATS[p.categoria] || CATS.Otros).ic; }
function emojiDe(nombre){ return CATS[sugerirCategoria(nombre)].ic; }

function render(){
  const auth = document.getElementById('auth');
  document.body.classList.toggle('sinsesion', !sesion);
  if(!sesion){ auth.innerHTML = vistaAuth(); auth.classList.remove('hidden'); avisarAsistente(); return; }
  auth.classList.add('hidden');
  document.querySelectorAll('.navbtn[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === vista));
  const chip = document.getElementById('planchip');
  chip.textContent = pagado() ? '💎 ' + plan().nombre : 'Plan gratis · Mejorar';
  chip.classList.toggle('pago', pagado());
  const f = {ini: vistaInicio, inv: vistaInventario, sal: vistaSalvavidas, com: vistaCompras, per: vistaPerfil}[vista];
  document.getElementById('vista').innerHTML = f();
  window.scrollTo(0,0);
  if(vista === 'per') cargarQR();
  avisarAsistente();
}
/* El asistente (js/asistente.js) se entera de cada cambio de pantalla y de sesión */
function avisarAsistente(){
  if(typeof Asistente !== 'undefined') Asistente.alRender();
}

function vistaInicio(){
  const c = resumenEstados(), act = activos();
  const urg = act.map(p => ({p, e: estado(p)})).filter(x => x.e.nivel !== 'verde').sort((a,b) => a.e.dias - b.e.dias);
  const h = new Date().getHours();
  const saludo = h < 12 ? 'Buenos días' : h < 18 ? 'Buenas tardes' : 'Buenas noches';
  const titulo = urg.length ? `Consume primero tus ${urg.length} producto${urg.length === 1 ? '' : 's'}` : 'Tu nevera está bajo control';
  const sub = urg.length ? `${c.rojo} urgente${c.rojo === 1 ? '' : 's'} y ${c.amarillo} por vencer pronto.` : 'Nada por vencer por ahora. ¡Buen trabajo!';
  const qa = (ic, t, s, tab, bg) => `<button class="qa-item" data-tab="${tab}"><span class="qaico" style="background:${bg}">${ic}</span><b>${t}</b><small>${s}</small></button>`;
  const kpi = (n, l, cls) => `<div class="kpi ${cls || ''}"><b>${n}</b><span>${l}</span></div>`;
  return `
    <div class="saludo"><div class="kicker">${saludo}</div><h1 style="margin:0;font-size:26px;font-weight:900">Hola${sesion ? ', ' + esc(sesion.nombre.split(' ')[0]) : ''} 👋</h1></div>
    <div class="hero">
      <div class="kicker light">✨ Resumen de hoy</div>
      <h2>${esc(titulo)}</h2>
      <p>${esc(sub)}</p>
      <button class="btn lima" data-act="prioridades">Ver prioridades →</button>
    </div>
    ${bannerPlan('Escaneo de facturas ilimitado y recetas completas')}
    <div class="kpis">
      ${kpi(act.length, 'Total productos')}
      ${kpi(c.verde, 'Buen estado', 'ok')}
      ${kpi(c.amarillo, 'Por vencer', 'warn')}
      ${kpi(c.vencidos, 'Vencidos', 'bad')}
    </div>
    <div class="kicker sec">Accesos rápidos</div>
    <div class="qa">
      ${qa('📦', 'Mi nevera', 'Revisa todo', 'inv', '#e2f3e9')}
      ${qa('⏰', 'Vencimientos', `${c.rojo + c.amarillo} por consumir`, 'inv', '#fdf1d2')}
      ${qa('🍲', 'Modo Salvavidas', 'Ideas para hoy', 'sal', '#fde6e1')}
      ${qa('🛒', 'Compras', 'Planea tu mercado', 'com', '#e3eef8')}
    </div>
    <button class="btn full" data-act="escanear">🧾 Escanear factura</button>
    <div class="kicker sec">No los dejes pasar</div>
    ${urg.length ? urg.slice(0,4).map(x => filaCompacta(x.p, x.e)).join('') : '<div class="card vacio">Nada por vencer. 🎉</div>'}
    ${urg.length ? '<div class="center"><button class="btn sec peq" data-tab="inv">Ver todos</button></div>' : ''}
    <div class="kicker sec">Actividad ${variosMiembros() ? 'del hogar' : 'reciente'}</div>
    ${db.actividad.length
      ? `<div class="card lista-act">${db.actividad.slice(0,5).map(filaActividad).join('')}
         ${db.actividad.length > 5 ? '<div class="center"><button class="btn sec peq" data-act="verActividad">Ver toda la actividad</button></div>' : ''}</div>`
      : '<div class="card vacio">Aquí verás lo que pasa en tu nevera.</div>'}`;
}
function filaCompacta(p, e){
  return `<div class="fila"><span class="ico-box ${e.nivel}">${icono(p)}</span><div class="info"><b>${esc(p.nombre)}</b><small>${esc(p.ubicacion)} · ${txtDias(e)}</small></div><span class="pill ${e.nivel[0]}">${{rojo:'Urgente',amarillo:'Pronto',verde:'Bien'}[e.nivel]}</span></div>`;
}

function vistaInventario(){
  const cons = db.productos.filter(p => p.estado === 'consumido').length;
  const desc = db.productos.filter(p => p.estado === 'desechado').length;
  const chips = [['todos','Todos'],['rojo','🔴 Urgentes'],['amarillo','🟡 Pronto'],['verde','🟢 Bien']];
  const cupo = pagado() ? '' : `<p class="ayuda">Plan gratis: ${activos().length} de ${PLANES.gratis.productos} productos usados.</p>`;
  return cabecera('Inventario', 'Mi nevera',
      `<div class="acc-head"><button class="btn sec" data-act="escanear">🧾 Escanear</button><button class="btn" data-act="nuevo">+ Agregar</button></div>`)
    + cupo
    + `<input id="buscar" class="search" placeholder="🔍 Buscar alimentos…" value="${esc(busqueda)}">`
    + `<div class="chips">${chips.map(([k,t]) => `<button class="chip ${filtro===k?'on':''}" data-act="filtro" data-v="${k}">${t}</button>`).join('')}</div>`
    + `<div class="meta-line">${activos().length} productos · Ordenados por vencimiento</div>`
    + `<div id="lista-inv">${listaInv()}</div>`
    + `<div class="kicker sec">Facturas escaneadas</div>`
    + listaFacturas()
    + `<p class="ayuda center">✅ ${cons} consumidos · 🗑️ ${desc} desechados</p>`;
}

function listaInv(){
  if(!db.productos.length){
    return `<div class="card vacio"><p>Aún no tienes productos registrados.</p>
      <button class="btn" data-act="nuevo">Registrar el primero</button>
      <button class="btn sec peq" data-act="escanear">🧾 Escanear factura</button>
      <button class="btn sec peq" data-act="ejemplo">Cargar ejemplo</button></div>`;
  }
  const items = activos().map(p => ({p, e: estado(p)}))
    .filter(x => (filtro === 'todos' || x.e.nivel === filtro) && norm(x.p.nombre).includes(norm(busqueda)))
    .sort((a,b) => a.e.dias - b.e.dias);
  if(!items.length) return `<div class="vacio">No hay productos con este filtro.</div>`;
  return items.map(({p,e}) => tarjeta(p,e)).join('');
}

function tarjeta(p, e){
  const etiq = {rojo:'Urgente', amarillo:'Pronto', verde:'Bien'}[e.nivel];
  const tipo = p.tipo === 'preferente' ? 'Consumo preferente' : 'Vence';
  return `<div class="item">
    <div class="ico-box ${e.nivel}">${icono(p)}</div>
    <div class="info">
      <b>${esc(p.nombre)}</b>
      <small>${esc(p.ubicacion)} · ${esc(p.categoria)}${p.factura ? ' · 🧾' : ''}</small>
      <small>${tipo}: ${fmt(p.fecha)}</small>
      ${p.por && variosMiembros() ? `<small class="por">${avatar(p.por, 'xs')} Agregado por ${esc(p.por)}</small>` : ''}
      <span class="pill ${e.nivel[0]}">${etiq} · ${txtDias(e)}</span>
      ${p.notas ? `<small>📝 ${esc(p.notas)}</small>` : ''}
      <div class="acciones">
        <button class="btn peq" data-act="estado" data-id="${p.id}" data-v="consumido">✅ Consumido</button>
        <button class="btn peq sec" data-act="estado" data-id="${p.id}" data-v="desechado">🗑️ Desechar</button>
        <button class="btn peq sec" data-act="editar" data-id="${p.id}">✏️ Editar</button>
        <button class="btn peq peligro" data-act="borrar" data-id="${p.id}">Borrar</button>
      </div>
    </div>
    <div class="cant"><b>${esc(p.cantidad)}</b><small>${esc(p.unidad)}</small></div>
  </div>`;
}

function listaFacturas(){
  if(!db.facturas.length) return `<div class="card vacio">Aún no has escaneado facturas.</div>`;
  return db.facturas.slice().reverse().map(f => `<div class="item">
      ${f.foto ? `<img class="foto" src="${f.foto}" alt="Factura">` : '<div class="ico-box">🧾</div>'}
      <div class="info">
        <b>${esc(f.tienda || 'Factura')}</b>
        <small>${fmt(f.fecha)} · ${f.items.length} productos${f.total ? ' · ' + cop(f.total) : ''}</small>
        <small>${f.items.map(i => esc(i.nombre)).slice(0,4).join(', ')}${f.items.length > 4 ? '…' : ''}</small>
        <div class="acciones"><button class="btn peq peligro" data-act="borrarFactura" data-id="${f.id}">Borrar factura</button></div>
      </div></div>`).join('');
}

function vistaSalvavidas(){
  const urg = activos().filter(p => estado(p).nivel !== 'verde');
  const h = cabecera('Cocina sin desperdicio', 'Recetas');
  if(!urg.length){
    return h + `<div class="card vacio">🎉 No tienes productos por vencer. El Modo Salvavidas se activa cuando algo esté en amarillo o rojo.</div>`;
  }
  const total = sugerencias().length;
  return h
    + `<div class="salv"><div class="ico-salv">✨</div><div><small>MODO SALVAVIDAS</small><b>Usa lo que vence primero</b><p>Encontramos ${total} receta${total === 1 ? '' : 's'} con tus alimentos prioritarios.</p></div></div>`
    + bannerPlan('Todas las recetas del Modo Salvavidas')
    + `<input id="buscarReceta" class="search" placeholder="🔍 Buscar una receta…" value="${esc(recBusq)}">`
    + `<div class="chips">${[['todas','Para ti'],['rapidas','Rápidas (≤ 15 min)']].map(([k,t]) => `<button class="chip ${recFiltro===k?'on':''}" data-act="recFiltro" data-v="${k}">${t}</button>`).join('')}</div>`
    + `<div id="lista-rec" class="grid-rec">${listaRecetas()}</div>`;
}
function listaRecetas(){
  const sug = sugerencias().filter(s => norm(s.r.n).includes(norm(recBusq)) && (recFiltro !== 'rapidas' || s.r.t <= 15));
  if(!sug.length) return `<div class="card vacio">No hay recetas con este filtro.</div>`;
  const limite = plan().recetas;
  let h = sug.slice(0, limite).map(s => tarjetaReceta(s)).join('');
  if(sug.length > limite){
    h += `<div class="bloq" style="grid-column:1/-1">${sug.slice(limite, limite + 2).map(s => tarjetaReceta(s)).join('')}
      <div class="candado"><div style="font-size:30px">🔒</div><b>${sug.length - limite} recetas más disponibles</b>
      <div class="meta">Plan Hogar · ${cop(PLANES.hogar.precio)}/mes o ${cop(PLANES.anual.precio)}/año</div>
      <button class="btn" data-act="verPlanes">Ver planes</button></div></div>`;
  }
  return h;
}
function tarjetaReceta(s){
  const cls = s.pct >= 70 ? 'v' : s.pct >= 40 ? 'a' : 'r';
  const total = s.r.ing.length, tienes = total - s.faltan.length;
  const emo = s.usa.length ? emojiDe(s.usa[0]) : '🍽️';
  const foto = s.r.img
    ? `<img src="img/recetas/${s.r.img}.svg" alt="Así puede quedar: ${esc(s.r.n)}" loading="lazy" width="400" height="240"><span class="rnota">Imagen ilustrativa</span>`
    : emo;
  return `<div class="rcard">
    <div class="rthumb${s.r.img ? ' con-foto' : ''}">${foto}<span class="pill ${cls} rbadge">${s.pct}% coincide</span></div>
    <div class="rbody">
      <small class="rk">Tienes ${tienes} de ${total} ingredientes</small>
      <h3>${esc(s.r.n)}</h3>
      <small>⏱️ ${s.r.t} min · Aprovecha: ${s.usa.map(esc).join(', ')}</small>
      ${s.faltan.length ? `<div class="faltan">Te faltan: ${s.faltan.map(esc).join(', ')}</div>` : `<small class="ok">✅ Tienes todos los ingredientes</small>`}
      <details><summary>Ver receta</summary>
        <p class="meta">Básicos asumidos: ${esc(s.r.basicos)}</p>
        <ol>${s.r.pasos.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      </details>
      <div class="acciones">
        <button class="btn peq" data-act="cocinar" data-nombre="${esc(s.r.n)}">🍳 Lo cociné</button>
        ${s.faltan.length ? `<button class="btn peq sec" data-act="aCompras" data-nombre="${esc(s.r.n)}">🛒 Añadir faltantes</button>` : ''}
      </div>
    </div></div>`;
}

function vistaCompras(){
  const items = db.compras;
  const listos = items.filter(c => c.comprado).length;
  const pct = items.length ? Math.round(listos / items.length * 100) : 0;
  const C = 2 * Math.PI * 24;
  return cabecera('Compra solo lo necesario', 'Compras')
    + `<div class="card resumenc"><div class="ico-box verde">🛒</div>
        <div><small>Lista actual</small><b>${items.length - listos} por comprar</b><small>${listos} producto${listos === 1 ? '' : 's'} listos</small></div>
        <svg width="60" height="60" viewBox="0 0 60 60" aria-label="${pct}% comprado"><circle cx="30" cy="30" r="24" fill="none" stroke="#e4f2d2" stroke-width="6"/><circle cx="30" cy="30" r="24" fill="none" stroke="#6aa51a" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C*pct/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 30 30)"/><text x="30" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#01462a">${pct}%</text></svg></div>`
    + bannerPlan('Lista de compras inteligente y compartida')
    + `<form class="card barra" data-form="compra"><input name="nombre" placeholder="Añadir producto a la lista…" required><button class="btn" type="submit">Añadir</button></form>`
    + `<div class="card">${items.length ? items.map(c => `<div class="item-compra">
          <input type="checkbox" class="chk" data-act="comprado" data-id="${c.id}" ${c.comprado ? 'checked' : ''}>
          <span style="flex:1" class="${c.comprado ? 'tachado' : ''}">${esc(c.nombre)}</span>
          ${c.por && variosMiembros() ? `<span class="quien" title="Lo pidió ${esc(c.por)}">${avatar(c.por, 'xs')}<span class="nombre-quien">${esc(c.por)}</span></span>` : ''}
          ${c.comprado ? `<button class="btn peq" data-act="pasarInv" data-id="${c.id}">→ Nevera</button>` : ''}
          <button class="btn peq peligro" data-act="borrarCompra" data-id="${c.id}">✕</button></div>`).join('')
        : '<div class="vacio">Tu lista está vacía. Añade faltantes desde Recetas (Modo Salvavidas).</div>'}</div>`
    + (items.some(c => c.comprado) ? `<button class="btn sec full" data-act="limpiarCompras">Quitar los comprados</button>` : '');
}

function vistaPerfil(){
  const cons = db.productos.filter(p => p.estado === 'consumido').length;
  const desc = db.productos.filter(p => p.estado === 'desechado').length;
  return cabecera('Tu cuenta', 'Mi perfil')
    + `<div class="card perfil"><div class="avatar">${esc((sesion ? sesion.nombre : 'F').charAt(0).toUpperCase())}</div><b>${esc(sesion ? sesion.nombre : 'Mi hogar')}</b><small>${esc(sesion ? sesion.correo : '')}</small><small>Plan ${esc(plan().nombre)}</small><div class="acciones center" style="justify-content:center"><button class="btn peq sec" data-act="salir">Cerrar sesión</button><button class="btn peq peligro" data-act="eliminarCuenta">Eliminar cuenta</button></div></div>`
    + `<div class="impacto"><small>MI IMPACTO</small><b>Cada alimento cuenta</b>
        <div class="imp-grid"><div><b>${cons}</b><small>consumidos</small></div><div><b>${desc}</b><small>desechados</small></div><div><b>${db.facturas.length}</b><small>facturas</small></div></div></div>`
    + `<div class="kicker sec">Mi hogar</div>` + vistaHogar()
    + `<div class="kicker sec">Compartir</div>` + vistaCompartir()
    + `<div class="kicker sec">Planes</div>` + vistaPlanes()
    + `<div class="kicker sec">Ajustes</div>` + vistaAjustes();
}

function vistaHogar(){
  const ms = miembros();
  const cuenta = n => db.productos.filter(p => p.por === n).length;
  return `<div class="card hogar">
    <div class="hogar-head"><div><small>Hogar</small><b>${esc(db.hogar.nombre)}</b></div>
      <button class="btn peq sec" data-act="renombrarHogar">✏️ Renombrar</button></div>
    <div class="miembros">${ms.map(m => `<div class="miembro">${avatar(m.nombre)}
        <div class="info"><b>${esc(m.nombre)}${m.nombre === yo() ? ' <span class="badge">Tú</span>' : ''}</b><small>${esc(m.rol || 'Integrante')} · ${cuenta(m.nombre)} productos registrados</small></div>
        ${m.nombre !== yo() ? `<button class="btn peq peligro" data-act="quitarMiembro" data-v="${esc(m.nombre)}" aria-label="Quitar a ${esc(m.nombre)}">✕</button>` : ''}
      </div>`).join('')}</div>
    <form class="barra" data-form="miembro" style="margin-top:12px">
      <input name="nombre" placeholder="Nombre de quien vive contigo" maxlength="24" required>
      <button class="btn" type="submit">Agregar</button>
    </form>
    <p class="ayuda">Así sabes quién agregó cada producto y quién pidió cada cosa de la lista de compras.</p>
  </div>`;
}

function vistaPlanes(){
  const orden = ['gratis','hogar','anual'];
  const cards = orden.map(k => {
    const p = PLANES[k];
    const activo = db.plan === k;
    const precio = k === 'gratis' ? 'Gratis' : `${cop(p.precio)}<small> / ${p.periodo}</small>`;
    return `<button class="plan ${k==='hogar'?'dest':''} ${activo?'sel':''}" data-act="${activo?'':'elegirPlan'}" data-v="${k}">
      <div class="barra" style="justify-content:space-between"><b style="font-size:17px;color:var(--oscuro)">${p.nombre}</b>
        ${k==='hogar' ? '<span class="badge">Más popular</span>' : ''}${activo ? '<span class="badge">Tu plan</span>' : ''}</div>
      <div class="precio" style="margin-top:6px">${precio}</div>
      <ul>${p.extras.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${activo ? '' : `<div class="meta" style="margin-top:8px;color:var(--oscuro);font-weight:700">Elegir este plan →</div>`}
    </button>`;
  }).join('');
  return `
    <div class="card">
      <h3 class="t">Elige tu plan</h3>
      <p class="meta">Prueba todo gratis y pasa a Hogar cuando lo necesites. Esta pantalla es una demostración: no se realiza ningún cobro.</p>
    </div>
    ${cards}
    <div class="card">
      <h3 class="t">Qué incluye cada sección</h3>
      <ul class="lista">
        <li>📦 <b>Inventario:</b> gratis hasta ${PLANES.gratis.productos} productos; Hogar, ilimitado.</li>
        <li>🛟 <b>Salvavidas:</b> gratis ${PLANES.gratis.recetas} recetas; Hogar, las ${RECETAS.length} recetas.</li>
        <li>🧾 <b>Facturas:</b> gratis ${PLANES.gratis.facturasMes} al mes; Hogar, ilimitadas con la cámara.</li>
        <li>🛒 <b>Compras:</b> lista inteligente incluida en Hogar.</li>
      </ul>
    </div>
    <div class="card">
      <h3 class="t">Modo demostración</h3>
      <p class="ayuda">Para presentar la app puedes cambiar de plan con un toque. En la versión final, esto lo hará el pago.</p>
      <div class="acciones">
        <button class="btn sec peq" data-act="${db.plan==='gratis'?'elegirPlan':'elegirPlan'}" data-v="gratis">Ver como plan gratis</button>
        <button class="btn fresco peq" data-act="elegirPlan" data-v="hogar">Activar Hogar (demo)</button>
      </div>
    </div>`;
}

function vistaAjustes(){
  return `
  <div class="card">
    <h3 class="t">Semáforo</h3>
    <div class="row">
      <div><label>🟡 Pronto: días antes de vencer</label><input type="number" min="1" max="30" id="ua" value="${db.ajustes.amarillo}"></div>
      <div><label>🔴 Urgente: días antes de vencer</label><input type="number" min="0" max="10" id="ur" value="${db.ajustes.rojo}"></div>
    </div>
    <p class="ayuda">Es urgente lo que vence en ese plazo o ya venció. Es pronto lo que vence antes del número de días amarillo.</p>
  </div>
  <div class="card">
    <h3 class="t">Copias de seguridad</h3>
    <p class="ayuda">Los datos se guardan en este dispositivo. Exporta un archivo para llevarlo a otro celular.</p>
    <div class="acciones">
      <button class="btn sec" data-act="exportar">⬇️ Exportar</button>
      <button class="btn sec" data-act="importar">⬆️ Importar</button>
    </div>
  </div>
  <div class="card">
    <h3 class="t">Datos</h3>
    <div class="acciones">
      <button class="btn sec" data-act="ejemplo">Cargar ejemplo</button>
      <button class="btn peligro" data-act="borrarTodo">Borrar todo</button>
    </div>
  </div>
  <div class="card">
    <h3 class="t">Vida útil orientativa</h3>
    <p class="ayuda">Se usa para sugerir la fecha límite al registrar. Confírmala siempre con el empaque.</p>
    <ul class="lista">${Object.entries(CATS).map(([k,v]) => `<li>${v.ic} ${esc(k)}: ~${v.dias} días</li>`).join('')}</ul>
  </div>
  <div class="card">
    <h3 class="t">Vencimiento vs. consumo preferente</h3>
    <p class="meta"><b>Fecha de vencimiento:</b> después de esa fecha el alimento no debe consumirse, por seguridad.<br>
    <b>Consumo preferente:</b> el producto conserva su calidad hasta esa fecha; después puede consumirse si se ve y huele bien.</p>
  </div>`;
}

/* ================= MODAL ================= */
function abrirModal(html){
  document.getElementById('sheet').innerHTML = html;
  document.getElementById('modal').classList.remove('hidden');
}
function cerrar(){
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('sheet').innerHTML = '';
  pendienteCompra = null;
  revision = null;
}

/* Formulario de producto */
function abrirForm(p){
  const edit = !!(p && p.id);
  p = p || {};
  const hoyS = iso(hoyDate());
  const fc = p.fechaCompra || hoyS;
  const cat = p.categoria || 'Fruta';
  abrirModal(`
  <form data-form="producto" data-id="${edit ? p.id : ''}" data-compra="${pendienteCompra || ''}">
    <h2>${edit ? 'Editar producto' : 'Nuevo producto'}</h2>
    <label>Nombre</label>
    <input name="nombre" required value="${esc(p.nombre||'')}" placeholder="Ej: Tomate chonto">
    <div class="row">
      <div><label>Categoría</label>
        <select name="categoria">${Object.keys(CATS).map(k => `<option ${k===cat?'selected':''}>${esc(k)}</option>`).join('')}</select></div>
      <div><label>Ubicación</label>
        <select name="ubicacion">${UBIC.map(u => `<option ${u===(p.ubicacion||'Nevera')?'selected':''}>${u}</option>`).join('')}</select></div>
    </div>
    <div class="row">
      <div><label>Cantidad</label>
        <input name="cantidad" type="number" min="0" step="any" required value="${p.cantidad ?? 1}"></div>
      <div><label>Unidad</label>
        <select name="unidad">${UNIDADES.map(u => `<option ${u===(p.unidad||'unidad')?'selected':''}>${u}</option>`).join('')}</select></div>
    </div>
    <div class="row">
      <div><label>Fecha de compra</label><input type="date" name="fechaCompra" required value="${fc}"></div>
      <div><label>Fecha límite</label><input type="date" name="fecha" required value="${p.fecha || hoyS}"></div>
    </div>
    <button type="button" class="sugerida" data-act="usarSugerida">${textoSugerida(fc, cat)}</button>
    ${variosMiembros() ? `<label>¿Quién lo agrega?</label>
    <select name="por">${miembros().map(m => `<option ${m.nombre === (p.por || yo()) ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select>` : ''}
    <label>Notas</label>
    <input name="notas" value="${esc(p.notas||'')}" placeholder="Opcional">
    <div class="acciones" style="margin-top:16px">
      <button type="button" class="btn sec" data-act="cerrar" style="flex:1">Cancelar</button>
      <button class="btn" type="submit" style="flex:1">Guardar</button>
    </div>
  </form>`);
}

/* Fecha límite orientativa según la categoría (se usa solo si la persona la elige) */
function textoSugerida(fechaCompra, cat){
  const c = CATS[cat] || CATS.Otros;
  return `💡 Sugerida para ${c.ic} ${esc(cat)}: <b>${fmt(sumar(fechaCompra, c.dias))}</b> · Usar`;
}

function guardarForm(f){
  const d = Object.fromEntries(new FormData(f));
  const nombre = (d.nombre || '').trim();
  if(!nombre){ toast('Escribe el nombre del producto'); return; }
  if(!d.fechaCompra || !d.fecha){ toast('Completa las fechas'); return; }
  if(d.fecha < d.fechaCompra){ toast('La fecha límite no puede ser anterior a la compra'); return; }
  const datos = {
    nombre, categoria: d.categoria, ubicacion: d.ubicacion,
    cantidad: Number(d.cantidad) || 0, unidad: d.unidad,
    fechaCompra: d.fechaCompra, fecha: d.fecha, notas: (d.notas || '').trim(),
    por: d.por || yo()
  };
  const id = f.dataset.id;
  const prev = id ? db.productos.find(p => p.id === id) : null;
  if(prev){
    Object.assign(prev, datos);           // al editar conserva su tipo de fecha
  } else {
    datos.tipo = 'vencimiento';
    if(!pagado() && activos().length >= PLANES.gratis.productos){
      cerrar(); abrirPlanesBloqueo(`Llegaste a ${PLANES.gratis.productos} productos del plan gratis`); return;
    }
    db.productos.push(Object.assign({id: uid(), estado: 'activo'}, datos));
    anotar('➕', `agregó "${nombre}" a la ${datos.ubicacion.toLowerCase()}`, datos.por);
  }
  if(f.dataset.compra) db.compras = db.compras.filter(c => c.id !== f.dataset.compra);
  guardar(); cerrar(); toast('Producto guardado'); render();
}

function abrirPlanesBloqueo(titulo){
  abrirModal(`
    <h2>${titulo}</h2>
    <p class="meta">Con el plan Hogar sigues sin límites. Elige tu plan:</p>
    ${planesMiniHTML()}
    <div class="acciones"><button class="btn sec full" data-act="cerrar">Ahora no</button></div>`);
}
function planesMiniHTML(){
  return ['hogar','anual'].map(k => `
    <button class="plan dest" data-act="pagar" data-v="${k}">
      <div class="barra" style="justify-content:space-between"><b style="color:var(--oscuro)">${PLANES[k].nombre}</b>${k==='anual'?'<span class="badge">Ahorra 28%</span>':''}</div>
      <div class="precio" style="margin-top:4px">${cop(PLANES[k].precio)}<small> / ${PLANES[k].periodo}</small></div>
    </button>`).join('');
}

/* Pago demo: muestra la interfaz, no cobra nada */
function abrirPago(k){
  const p = PLANES[k];
  abrirModal(`
    <h2>Confirmar plan ${p.nombre}</h2>
    <p class="meta">Total: <b style="color:var(--oscuro);font-size:18px">${cop(p.precio)}</b> / ${p.periodo}</p>
    <form data-form="pago" data-v="${k}">
      <label>Método de pago</label>
      <div class="metodo">
        <label><input type="radio" name="metodo" value="nequi" checked>Nequi</label>
        <label><input type="radio" name="metodo" value="daviplata">Daviplata</label>
        <label><input type="radio" name="metodo" value="pse">PSE</label>
        <label><input type="radio" name="metodo" value="tarjeta">Tarjeta</label>
      </div>
      <div class="demo">🧪 <b>Demostración:</b> esta pantalla muestra cómo sería el pago. No se pide ningún dato bancario, no se cobra nada y el plan solo cambia en este dispositivo.</div>
      <div class="acciones">
        <button type="button" class="btn sec" data-act="cerrar" style="flex:1">Cancelar</button>
        <button class="btn fresco" type="submit" style="flex:1">Simular pago</button>
      </div>
    </form>`);
}

/* ================= FACTURAS (cámara + OCR) ================= */
let tesseractListo = null;
function cargarTesseract(){
  if(window.Tesseract) return Promise.resolve();
  if(!tesseractListo){
    tesseractListo = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = ok;
      s.onerror = () => fail(new Error('No se pudo cargar el lector de texto. Revisa tu conexión.'));
      document.head.appendChild(s);
    });
  }
  return tesseractListo;
}

function escanearFactura(){
  if(!pagado() && facturasEsteMes() >= PLANES.gratis.facturasMes){
    abrirPlanesBloqueo(`Ya usaste tus ${PLANES.gratis.facturasMes} facturas de este mes`);
    return;
  }
  document.getElementById('camara').click();
}

/* Reduce la foto para leerla bien y para guardar una miniatura liviana */
function prepararImagen(file){
  return new Promise((ok, fail) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * escala); c.height = Math.round(img.height * escala);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0,0,c.width,c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const t = document.createElement('canvas');
      const te = Math.min(1, 320 / Math.max(img.width, img.height));
      t.width = Math.round(img.width * te); t.height = Math.round(img.height * te);
      t.getContext('2d').drawImage(img, 0, 0, t.width, t.height);
      URL.revokeObjectURL(url);
      ok({lectura: c, miniatura: t.toDataURL('image/jpeg', 0.6)});
    };
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('No se pudo abrir la imagen')); };
    img.src = url;
  });
}

async function procesarFactura(file){
  abrirModal(`<div class="cargando"><div class="spin"></div><b>Leyendo la factura…</b>
    <p class="meta" id="progreso">Preparando la imagen</p></div>`);
  try{
    const {lectura, miniatura} = await prepararImagen(file);
    await cargarTesseract();
    const logger = m => {
      const el = document.getElementById('progreso');
      if(el && m.status) el.textContent = `Reconociendo texto… ${Math.round((m.progress||0)*100)}%`;
    };
    /* Modo 6 ("un solo bloque de texto"): sin él, Tesseract toma los nombres y los precios
       de la factura como dos columnas separadas y ya no se puede saber qué precio es de qué producto. */
    const worker = await Tesseract.createWorker('spa', 1, {logger});
    let data;
    try{
      await worker.setParameters({tessedit_pageseg_mode: '6'});
      ({ data } = await worker.recognize(lectura));
    }finally{
      worker.terminate();
    }
    const parsed = parsearFactura(data.text || '');
    revision = {foto: miniatura, tienda: parsed.tienda, total: parsed.total, fecha: hoyDate() && iso(hoyDate()), items: parsed.items, texto: data.text || ''};
    mostrarRevision();
  }catch(err){
    abrirModal(`<h2>No pudimos leer la factura</h2><p class="meta">${esc(err.message || 'Intenta de nuevo con una foto más clara y bien iluminada.')}</p>
      <div class="acciones"><button class="btn sec" data-act="cerrar" style="flex:1">Cerrar</button>
      <button class="btn" data-act="manual" style="flex:1">Agregar a mano</button></div>`);
  }
}

/* Interpreta el texto de la factura: líneas con nombre y precio */
function parsearFactura(texto){
  const ignorar = /(total|subtotal|iva|impuesto|factura|nit|fecha|hora|cajero|gracias|cambio|efectivo|tarjeta|resoluci|direcci|tel|descuento|propina|vendedor|caja|ticket|regimen|rut|cliente|saldo|pago)/i;
  let tienda = '', total = 0;
  const items = [];
  texto.split('\n').map(l => l.replace(/\s+/g,' ').trim()).filter(Boolean).forEach(l => {
    if(!tienda && l.length > 3 && !/\d{4,}/.test(l) && !ignorar.test(l)) tienda = l;
    if(/^total/i.test(norm(l))){
      const t = l.match(/([\d.]+(?:,\d{1,2})?)\s*$/);
      if(t) total = aNumero(t[1]);
      return;
    }
    if(ignorar.test(l)) return;
    const m = l.match(/^(\d+(?:[.,]\d+)?\s*[xX]?\s+)?(.*?[A-Za-zÁÉÍÓÚáéíóúÑñ].*?)\s+\$?\s*(\d[\d.]*(?:,\d{1,2})?)\s*$/);
    if(!m) return;
    const precio = aNumero(m[3]);
    if(precio < 50) return;
    let nombre = m[2].replace(/[|*#_]/g,' ').replace(/\s+/g,' ').trim();
    if(nombre.length < 2) return;
    const cant = m[1] ? parseFloat(m[1].replace(',','.')) : 1;
    items.push({nombre: capitalizar(nombre), cantidad: cant > 0 && cant < 100 ? cant : 1, precio, categoria: sugerirCategoria(nombre), incluir: true});
  });
  return {tienda: tienda.slice(0,40), total, items};
}
function aNumero(s){
  // Acepta 4.500 · 4500 · 4.500,00 · 4500,00
  const n = parseFloat(String(s).replace(/\./g,'').replace(',','.'));
  return isNaN(n) ? 0 : n;
}
/* "HUEVOS AA DE CAMPO" → "Huevos AA de Campo": conectores en minúscula, siglas cortas en mayúscula */
function capitalizar(s){
  const menores = ['de','del','la','las','el','los','y','en','con','sin','a','al','un','por'];
  return s.toLowerCase().split(' ').map((w, i) => {
    if(i > 0 && menores.includes(w)) return w;
    if(/^[a-z]{2}$/.test(w) && !menores.includes(w)) return w.toUpperCase();
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
}
function sugerirCategoria(nombre){
  const n = norm(nombre);
  for(const [re, cat] of PISTAS) if(re.test(n)) return cat;
  return 'Otros';
}

function mostrarRevision(){
  const r = revision;
  const filas = r.items.map((it,i) => `
    <tr>
      <td><input type="checkbox" class="chk" data-act="incluir" data-i="${i}" ${it.incluir?'checked':''}></td>
      <td><input name="n${i}" value="${esc(it.nombre)}"></td>
      <td style="width:64px"><input name="q${i}" type="number" min="0" step="any" value="${it.cantidad}"></td>
      <td style="width:92px"><input name="p${i}" type="number" min="0" value="${Math.round(it.precio)}"></td>
    </tr>
    <tr><td></td><td colspan="3"><select name="c${i}" style="font-size:13px;padding:6px">${Object.keys(CATS).map(k => `<option ${k===it.categoria?'selected':''}>${esc(k)}</option>`).join('')}</select></td></tr>`).join('');
  abrirModal(`
    <form data-form="revision">
      <h2>Revisa lo que leímos</h2>
      <p class="meta">Corrige los nombres o desmarca lo que no sea un alimento. Nada se guarda hasta que confirmes.</p>
      <div class="row" style="margin-top:8px">
        <div><label>Tienda</label><input name="tienda" value="${esc(r.tienda)}" placeholder="Nombre de la tienda"></div>
        <div><label>Fecha de compra</label><input type="date" name="fecha" value="${r.fecha}"></div>
      </div>
      ${r.items.length ? `<table class="tabla" style="width:100%;margin-top:10px;font-size:14px">
        <thead><tr class="meta"><td></td><td>Producto</td><td>Cant.</td><td>Precio</td></tr></thead>
        <tbody>${filas}</tbody></table>`
        : `<div class="card vacio" style="margin-top:10px">No encontramos productos en la foto. Prueba con más luz o agrégalos a mano.</div>`}
      <div class="acciones" style="margin-top:12px">
        <button type="button" class="btn sec" data-act="cerrar" style="flex:1">Descartar</button>
        <button class="btn" type="submit" style="flex:1">Guardar en inventario</button>
      </div>
    </form>`);
}

function guardarRevision(f){
  const r = revision; if(!r) return;
  const fd = new FormData(f);
  const hoyS = fd.get('fecha') || iso(hoyDate());
  const tienda = String(fd.get('tienda') || '').trim();
  const seleccion = r.items.map((it,i) => ({
    ok: f.querySelector(`[data-act="incluir"][data-i="${i}"]`)?.checked,
    nombre: String(fd.get('n'+i) || '').trim(),
    cantidad: Number(fd.get('q'+i)) || 1,
    precio: Number(fd.get('p'+i)) || 0,
    categoria: String(fd.get('c'+i) || 'Otros')
  })).filter(x => x.ok && x.nombre);
  if(!seleccion.length){ toast('Selecciona al menos un producto'); return; }
  const nuevos = seleccion.length;
  if(!pagado() && activos().length + nuevos > PLANES.gratis.productos){
    cerrar(); abrirPlanesBloqueo(`Esta factura supera los ${PLANES.gratis.productos} productos del plan gratis`); return;
  }
  const facturaId = uid();
  seleccion.forEach(x => {
    const cat = CATS[x.categoria] ? x.categoria : 'Otros';
    db.productos.push({
      id: uid(), estado:'activo', nombre: x.nombre, categoria: cat, cantidad: x.cantidad,
      unidad: 'unidad', ubicacion: 'Nevera', tipo: 'vencimiento',
      fechaCompra: hoyS, fecha: sumar(hoyS, CATS[cat].dias), notas: '', factura: facturaId, por: yo()
    });
  });
  /* El precio de cada línea de la factura ya es el total de esa línea.
     Se usa el TOTAL impreso si se leyó; si no, la suma de las líneas elegidas. */
  const total = r.total || seleccion.reduce((s,x) => s + x.precio, 0);
  db.facturas.push({id: facturaId, fecha: hoyS, tienda, total, foto: r.foto, items: seleccion});
  anotar('🧾', `escaneó una factura de ${tienda || 'una tienda'} · ${nuevos} producto${nuevos === 1 ? '' : 's'}`);
  revision = null;
  guardar(); cerrar(); toast(`${nuevos} producto${nuevos === 1 ? '' : 's'} guardado${nuevos === 1 ? '' : 's'} desde la factura`); vista = 'inv'; render();
}

/* ================= OTRAS ACCIONES ================= */
function ejemplo(){
  if(db.productos.length && !confirm('Esto reemplaza tus productos, compras y facturas por datos de ejemplo. ¿Continuar?')) return;
  const ej = DEMO.ejemplo(miembros());
  if(!pagado()){
    let n = 0;
    ej.productos = ej.productos.filter(p => p.estado !== 'activo' || ++n <= PLANES.gratis.productos - 4);
  }
  db.productos = ej.productos;
  db.facturas = ej.facturas;
  db.compras = ej.compras;
  db.actividad = ej.actividad;
  guardar(); toast('Ejemplo cargado');
}

function exportar(){
  const blob = new Blob([JSON.stringify(db, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'freshwise-' + iso(hoyDate()) + '.json';
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

async function importar(input){
  const file = input.files[0];
  if(!file) return;
  try{
    const d = JSON.parse(await file.text());
    if(!Array.isArray(d.productos)) throw new Error('formato');
    db = normalizar(d);
    guardar(); toast('Datos importados');
  }catch(e){ toast('Archivo no válido'); }
  input.value = '';
  render();
}

let toastTimer;
function toast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ================= INICIO DE SESIÓN (base de datos local) ================= */
let sesion = null;
let authModo = 'login';          // la app siempre abre en "Iniciar sesión"
let ocupado = false;

function vistaAuth(){
  const reg = authModo === 'registro';
  return `<div class="auth-box">
    <img class="auth-logo" src="img/logo-vertical.png" alt="Freshwise">
    <h1 class="auth-tit">${reg ? 'Crea tu cuenta' : 'Iniciar sesión'}</h1>
    <p class="ayuda center">${reg ? 'Guarda tus alimentos y evita el desperdicio.' : 'Entra para ver tu nevera.'}</p>
    <form class="card" data-form="${reg ? 'registro' : 'login'}" novalidate>
      ${reg ? '<label for="a-nombre">Nombre</label><input id="a-nombre" name="nombre" required autocomplete="name" placeholder="Tu nombre">' : ''}
      <label for="a-correo">Correo</label>
      <input id="a-correo" name="correo" type="email" required autocomplete="email" inputmode="email" placeholder="tucorreo@ejemplo.com">
      <label for="a-clave">Contraseña</label>
      <div class="clave">
        <input id="a-clave" name="clave" type="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="${reg ? 'Mínimo 6 caracteres' : 'Tu contraseña'}">
        <button type="button" class="ver-clave" data-act="verClave" aria-label="Mostrar contraseña">👁️</button>
      </div>
      ${reg ? `<label for="a-clave2">Repite la contraseña</label>
      <input id="a-clave2" name="clave2" type="password" required autocomplete="new-password">` : ''}
      <label class="recordar"><input type="checkbox" name="recordar" checked> Mantener la sesión iniciada</label>
      <p class="auth-error hidden" id="auth-error" role="alert"></p>
      <button class="btn full" type="submit">${reg ? 'Crear cuenta' : 'Entrar'}</button>
    </form>
    <p class="center ayuda">${reg ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}
      <button class="btn sec peq" data-act="authModo" data-v="${reg ? 'login' : 'registro'}">${reg ? 'Inicia sesión' : 'Regístrate'}</button></p>
    <p class="nota-local">🔒 Tu cuenta y tus datos se guardan solo en este dispositivo, en la base de datos local del navegador.</p>
  </div>`;
}
function errorAuth(msg){
  const el = document.getElementById('auth-error');
  if(el){ el.textContent = msg; el.classList.remove('hidden'); }
}
function bloquearForm(f, si){
  ocupado = si;
  const b = f.querySelector('button[type=submit]');
  if(b){ b.disabled = si; b.textContent = si ? 'Un momento…' : (f.dataset.form === 'registro' ? 'Crear cuenta' : 'Entrar'); }
}
const correoValido = c => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);

async function abrirSesion(u, recordar){
  ocupado = false;   // el formulario desaparece: libera el bloqueo para el próximo inicio de sesión
  sesion = {nombre: u.nombre, correo: u.correo};
  if(recordar) await BD.guardarSesion({...sesion, desde: new Date().toISOString()});
  else { await BD.borrarSesion(); sessionStorage.setItem('freshwise-sesion', JSON.stringify(sesion)); }
  db = normalizar(await BD.leerDatos(u.correo));
  if(DEMO.refrescar(db)) guardar();
  vista = 'ini'; filtro = 'todos'; busqueda = ''; recFiltro = 'todas'; recBusq = '';
}

async function registrar(f){
  if(ocupado) return;
  const nombre = f.nombre.value.trim(), correo = f.correo.value.trim().toLowerCase();
  const clave = f.clave.value, clave2 = f.clave2.value;
  if(!nombre) return errorAuth('Escribe tu nombre.');
  if(!correoValido(correo)) return errorAuth('Escribe un correo válido.');
  if(clave.length < 6) return errorAuth('La contraseña debe tener al menos 6 caracteres.');
  if(clave !== clave2) return errorAuth('Las contraseñas no coinciden.');
  bloquearForm(f, true);
  try{
    await new Promise(r => setTimeout(r, 30));   // deja pintar "Un momento…"
    const u = await BD.crearUsuario({nombre, correo, clave});
    await abrirSesion(u, f.recordar.checked);
    toast(`Bienvenido, ${u.nombre.split(' ')[0]}`);
    render();
  }catch(e){
    bloquearForm(f, false);
    errorAuth(e.message || 'No se pudo crear la cuenta.');
  }
}
async function entrar(f){
  if(ocupado) return;
  const correo = f.correo.value.trim().toLowerCase(), clave = f.clave.value;
  if(!correoValido(correo) || !clave) return errorAuth('Escribe tu correo y tu contraseña.');
  bloquearForm(f, true);
  try{
    await new Promise(r => setTimeout(r, 30));
    const u = await BD.verificar(correo, clave);
    if(!u){ bloquearForm(f, false); return errorAuth('Correo o contraseña incorrectos.'); }
    await abrirSesion(u, f.recordar.checked);
    toast(`Hola de nuevo, ${u.nombre.split(' ')[0]}`);
    render();
  }catch(e){
    bloquearForm(f, false);
    errorAuth(e.message || 'No se pudo iniciar sesión.');
  }
}
async function cerrarSesion(){
  sesion = null;
  ocupado = false;
  db = vacio();
  sessionStorage.removeItem('freshwise-sesion');
  try{ await BD.borrarSesion(); }catch(e){}
  authModo = 'login';
  toast('Sesión cerrada');
  render();
}
async function eliminarCuenta(){
  if(!sesion) return;
  if(!confirm('Se borrará tu cuenta y todos tus datos de este dispositivo. ¿Continuar?')) return;
  await BD.eliminarUsuario(sesion.correo);
  await cerrarSesion();
  toast('Cuenta eliminada');
}

/* Pasa los datos de la versión anterior (localStorage) a la base de datos local */
async function migrarDatosAntiguos(){
  try{
    const viejos = JSON.parse(localStorage.getItem('freshwise-usuarios') || '[]');
    for(const u of viejos){
      if(u && u.correo && u.clave && !(await BD.obtenerUsuario(u.correo))){
        await BD.crearUsuario({nombre: u.nombre || 'Usuario', correo: u.correo, clave: u.clave});
      }
    }
    const datosViejos = localStorage.getItem(KEY);
    if(datosViejos && viejos[0] && !(await BD.leerDatos(viejos[0].correo))){
      await BD.guardarDatos(viejos[0].correo.toLowerCase(), normalizar(JSON.parse(datosViejos)));
    }
    ['freshwise-usuarios', 'freshwise-sesion', KEY].forEach(k => localStorage.removeItem(k));
  }catch(e){ /* si algo falla, la app sigue funcionando */ }
}

/* Al abrir la app: recupera la sesión guardada o muestra "Iniciar sesión" */
async function arrancar(){
  try{
    await BD.abrir();
    await migrarDatosAntiguos();
    try{ await DEMO.sembrar(); }catch(e){ console.warn('No se pudieron crear las cuentas demo', e); }
    let guardada = await BD.leerSesion();
    if(!guardada){ try{ guardada = JSON.parse(sessionStorage.getItem('freshwise-sesion')); }catch(e){} }
    if(guardada && await BD.obtenerUsuario(guardada.correo)){
      sesion = {nombre: guardada.nombre, correo: guardada.correo};
      db = normalizar(await BD.leerDatos(guardada.correo));
      if(DEMO.refrescar(db)) guardar();
    }
  }catch(e){
    document.getElementById('auth').innerHTML = `<div class="auth-box card center"><h2>No se pudo abrir la base de datos</h2>
      <p class="meta">${esc(e.message)}. Si estás en modo incógnito, abre la app en una ventana normal.</p></div>`;
    document.getElementById('auth').classList.remove('hidden');
    return;
  }
  render();
}

/* ================= COMPARTIR CON QR ================= */
function vistaCompartir(){
  return `<div class="card compartir">
    <div class="qr-box" id="qr-box"><div class="spin"></div></div>
    <div>
      <h3 class="t">Abre Freshwise en otro celular</h3>
      <p class="ayuda">Escanea este código con la cámara de otro celular para abrir la app. Cada persona crea su propia cuenta, que se guarda en su dispositivo.</p>
      <p class="qr-url" id="qr-url"></p>
    </div>
  </div>`;
}
async function cargarQR(){
  const caja = document.getElementById('qr-box'), url = document.getElementById('qr-url');
  if(!caja) return;
  const local = location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname);
  if(local){
    caja.innerHTML = '<span style="font-size:34px">🌐</span>';
    url.textContent = 'El QR aparecerá aquí cuando la app esté publicada (por ejemplo, en Vercel).';
    return;
  }
  try{
    await cargarScript('js/qrcode.js');
    const dir = location.origin + location.pathname.replace(/index\.html$/, '');
    const qr = qrcode(0, 'M'); qr.addData(dir); qr.make();
    caja.innerHTML = qr.createSvgTag({cellSize: 4, margin: 1, scalable: true}).replace(/fill="black"/g, 'fill="#01462a"');
    url.textContent = dir;
  }catch(e){
    caja.innerHTML = '<span style="font-size:34px">📵</span>';
    url.textContent = 'No se pudo generar el código QR.';
  }
}
function cargarScript(src){
  return new Promise((ok, fail) => {
    if(document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error('sin conexión'));
    document.head.appendChild(s);
  });
}

/* ================= EVENTOS ================= */
document.addEventListener('click', e => {
  if(e.target.id === 'modal'){ cerrar(); return; }
  const t = e.target.closest('[data-tab],[data-act]');
  if(!t) return;
  if(t.dataset.tab){ vista = t.dataset.tab; render(); return; }

  const a = t.dataset.act, id = t.dataset.id;
  switch(a){
    case 'nuevo':      pendienteCompra = null; abrirForm(); return;
    case 'editar':     abrirForm(db.productos.find(p => p.id === id)); return;
    case 'cerrar':     cerrar(); return;
    case 'usarSugerida': {
      const f = t.form, c = CATS[f.elements.categoria.value] || CATS.Otros;
      if(!f.elements.fechaCompra.value) return;
      f.elements.fecha.value = sumar(f.elements.fechaCompra.value, c.dias);
      toast('Fecha sugerida aplicada');
      return;
    }
    case 'filtro':     filtro = t.dataset.v; break;
    case 'estado': {
      const p = db.productos.find(x => x.id === id);
      if(p){
        p.estado = t.dataset.v;
        const cons = t.dataset.v === 'consumido';
        anotar(cons ? '✅' : '🗑️', `${cons ? 'marcó como consumido' : 'desechó'} "${p.nombre}"`);
        toast(cons ? 'Marcado como consumido' : 'Marcado como desechado');
      }
      break;
    }
    case 'borrar':
      if(confirm('¿Borrar este producto?')) db.productos = db.productos.filter(p => p.id !== id);
      break;
    case 'escanear':   escanearFactura(); return;
    case 'manual':     cerrar(); abrirForm(); return;
    case 'borrarFactura':
      if(confirm('Se borrará la factura. Los productos que ya guardaste se quedan en el inventario.')) db.facturas = db.facturas.filter(f => f.id !== id);
      break;
    case 'recFiltro': recFiltro = t.dataset.v; break;
    case 'prioridades': filtro = 'rojo'; vista = 'inv'; break;
    case 'incluir': return;
    case 'verPlanes': cerrar(); vista = 'per'; break;
    case 'elegirPlan':
      if(t.dataset.v === 'gratis'){
        if(db.plan !== 'gratis') anotar('↩️', 'cambió al plan Gratis');
        db.plan = 'gratis'; toast('Plan gratis activo');
      }
      else { abrirPago(t.dataset.v); return; }
      break;
    case 'pagar':      abrirPago(t.dataset.v); return;
    case 'ajustes':    vista = 'per'; break;
    case 'authModo':   authModo = t.dataset.v; render(); return;
    case 'salir':      cerrarSesion(); return;
    case 'eliminarCuenta': eliminarCuenta(); return;
    case 'verClave': {
      const inp = t.parentElement.querySelector('input');
      const ver = inp.type === 'password';
      inp.type = ver ? 'text' : 'password';
      t.textContent = ver ? '🙈' : '👁️';
      t.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
      return;
    }
    case 'ejemplo':    ejemplo(); break;
    case 'borrarTodo':
      if(confirm('Se borrarán todos los productos, compras y facturas. ¿Continuar?')){
        db = {productos:[], compras:[], facturas:[], actividad:[], hogar:db.hogar, ajustes:db.ajustes, plan:db.plan};
      }
      break;
    case 'exportar':   exportar(); return;
    case 'importar':   document.getElementById('archivo').click(); return;
    case 'aCompras': {
      const s = sugerencias().find(x => x.r.n === t.dataset.nombre);
      if(s){
        s.faltan.forEach(n => {
          if(!db.compras.some(c => norm(c.nombre) === norm(n))) db.compras.push({id:uid(), nombre:n, comprado:false, por:yo()});
        });
        anotar('🛒', `añadió a la lista lo que falta para ${s.r.n}`);
        toast('Faltantes añadidos a compras');
      }
      vista = 'com';
      break;
    }
    case 'pasarInv': {
      const c = db.compras.find(x => x.id === id);
      if(c){ pendienteCompra = id; abrirForm({nombre: c.nombre}); return; }
      break;
    }
    case 'borrarCompra': db.compras = db.compras.filter(c => c.id !== id); break;
    case 'cocinar': {
      const s = sugerencias().find(x => x.r.n === t.dataset.nombre);
      if(!s) break;
      const usados = s.r.ing.map(([, kws]) => activos().find(p => estado(p).nivel !== 'verde' && kws.some(k => coincide(p.nombre, k)))).filter(Boolean);
      const lista = [...new Set(usados)];
      if(!confirm(`¿Cocinaste ${s.r.n}? Se marcarán como consumidos: ${lista.map(p => p.nombre).join(', ')}.`)) return;
      lista.forEach(p => { p.estado = 'consumido'; });
      anotar('🍲', `cocinó ${s.r.n} con lo que vencía`);
      toast(`¡Bien! Salvaste ${lista.length} producto${lista.length === 1 ? '' : 's'}`);
      break;
    }
    case 'verActividad':
      abrirModal(`<h2>Actividad ${variosMiembros() ? 'del hogar' : 'reciente'}</h2>
        <div class="lista-act">${db.actividad.map(filaActividad).join('')}</div>
        <div class="acciones"><button class="btn sec full" data-act="cerrar">Cerrar</button></div>`);
      return;
    case 'renombrarHogar': {
      const n = prompt('Nombre del hogar', db.hogar.nombre);
      if(n === null) return;
      if(!n.trim()) return;
      db.hogar.nombre = n.trim().slice(0, 40);
      toast('Nombre del hogar actualizado');
      break;
    }
    case 'quitarMiembro': {
      const n = t.dataset.v;
      if(n === yo() || !confirm(`¿Quitar a ${n} del hogar? Sus productos se quedan en la nevera.`)) return;
      db.hogar.miembros = miembros().filter(m => m.nombre !== n);
      anotar('👋', `quitó a ${n} del hogar`);
      toast(`${n} ya no está en el hogar`);
      break;
    }
    case 'limpiarCompras': db.compras = db.compras.filter(c => !c.comprado); break;
    default: return;
  }
  guardar();
  render();
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const tipo = f.dataset.form;
  if(tipo === 'registro'){ registrar(f); return; }
  if(tipo === 'login'){ entrar(f); return; }
  if(tipo === 'producto') guardarForm(f);
  else if(tipo === 'revision') guardarRevision(f);
  else if(tipo === 'pago'){
    db.plan = f.dataset.v;
    anotar('💎', `activó el plan ${PLANES[db.plan].nombre}`);
    guardar(); cerrar();
    toast(`Demo: plan ${PLANES[db.plan].nombre} activado. No se realizó ningún cobro.`);
    vista = 'per'; render();
  }
  else if(tipo === 'compra'){
    const n = f.elements.nombre.value.trim();
    if(n){
      db.compras.push({id:uid(), nombre:n, comprado:false, por:yo()});
      anotar('🛒', `añadió "${n}" a la lista de compras`);
      guardar(); render();
    }
  }
  else if(tipo === 'miembro'){
    const n = f.elements.nombre.value.trim().replace(/\s+/g, ' ').slice(0, 24);
    if(!n) return;
    if(miembros().some(m => norm(m.nombre) === norm(n))){ toast('Esa persona ya está en el hogar'); return; }
    db.hogar.miembros.push({nombre: n, rol: 'Integrante'});
    anotar('👋', `agregó a ${n} al hogar`);
    guardar(); toast(`${n} ahora es parte del hogar`); render();
  }
});

document.addEventListener('input', e => {
  if(e.target.id === 'buscarReceta'){ recBusq = e.target.value; const el = document.getElementById('lista-rec'); if(el) el.innerHTML = listaRecetas(); }
  if(e.target.id === 'buscar'){
    busqueda = e.target.value;
    const el = document.getElementById('lista-inv');
    if(el) el.innerHTML = listaInv();
  }
});

document.addEventListener('change', e => {
  const el = e.target;
  if(el.id === 'archivo'){ importar(el); return; }
  if(el.id === 'camara'){
    const file = el.files[0];
    el.value = '';
    if(file) procesarFactura(file);
    return;
  }
  if(el.dataset.act === 'comprado'){
    const c = db.compras.find(x => x.id === el.dataset.id);
    if(c){
      c.comprado = el.checked;
      if(el.checked) anotar('✔️', `compró "${c.nombre}"`);
      guardar(); render();
    }
    return;
  }
  if(el.id === 'ua' || el.id === 'ur'){
    db.ajustes.amarillo = Math.max(1, Math.min(30, parseInt(document.getElementById('ua').value) || 3));
    db.ajustes.rojo = Math.max(0, Math.min(10, parseInt(document.getElementById('ur').value) || 0));
    if(db.ajustes.rojo >= db.ajustes.amarillo) db.ajustes.rojo = Math.max(0, db.ajustes.amarillo - 1);
    guardar(); render(); return;
  }
  const f = el.form;
  if(f && f.dataset.form === 'producto'){
    if((el.name === 'categoria' || el.name === 'fechaCompra') && f.elements.fechaCompra.value){
      const b = f.querySelector('[data-act=usarSugerida]');
      if(b) b.innerHTML = textoSugerida(f.elements.fechaCompra.value, f.elements.categoria.value);
    }
  }
});

arrancar();
