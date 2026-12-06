/* =========================================================
   FRESHWISE · Asistente "Fresi"
   ---------------------------------------------------------
   Personaje que acompaña al usuario dentro de la app:
     · Al entrar saluda por el nombre y avisa qué está por vencer.
     · Sugiere recetas con lo que vence primero.
     · Da tips para conservar los alimentos.
     · Responde preguntas frecuentes en un chat.

   Funciona sin internet y sin inteligencia artificial externa:
   lee los datos del usuario (db) y responde con reglas.
   Usa funciones de app.js (activos, estado, sugerencias, yo…),
   por eso se carga DESPUÉS de app.js.
   ========================================================= */
const Asistente = (() => {
  const NOMBRE = 'Fresi';
  const IMG = 'img/asistente.png';
  const CARA = 'img/asistente-cara.png';

  let abierto = false;          // ¿panel de chat abierto?
  let mensajes = [];            // historial de la sesión actual
  let saludadoPara = null;      // correo del usuario ya saludado
  let sinLeer = false;          // punto verde en el botón
  let timerSaludo = null;
  let tipsUsados = [];
  let timerBurbuja = null;
  let vistaDelSaludo = null;     // pantalla en la que apareció el globo

  /* ---------- Tips para no desperdiciar comida ---------- */
  const TIPS = [
    'Guarda los bananos fuera de la nevera y lejos de otras frutas: sueltan etileno y hacen que todo madure más rápido.',
    'Las hierbas como el cilantro y el perejil duran más con los tallos en un vaso con agua, dentro de la nevera.',
    'Aplica “primero en entrar, primero en salir”: pon adelante lo que compraste antes y atrás lo nuevo.',
    'El pan que no alcanzas a comer se puede congelar en tajadas y tostar directamente, sin descongelar.',
    '“Consumo preferente” no es lo mismo que “vencimiento”: lo primero habla de calidad; lo segundo, de seguridad.',
    'Descongela la carne y el pollo dentro de la nevera, nunca sobre el mesón a temperatura ambiente.',
    'Lava las fresas justo antes de comerlas y no antes de guardarlas: la humedad las daña más rápido.',
    'Los tomates maduran mejor fuera de la nevera; cuando ya estén maduros, refrigéralos para que duren más.',
    'No guardes las papas junto a las cebollas: la cebolla hace que la papa germine antes.',
    'Un aguacate que ya está maduro aguanta unos días más si lo pasas a la nevera.',
    'Antes de ir al mercado revisa tu nevera aquí en Freshwise: así no compras repetido.',
    'La nevera debe estar a 4 °C o menos y el congelador a −18 °C.',
    'Las sobras cocinadas se guardan en recipientes cerrados y duran unos 3 a 4 días en la nevera.',
    'Planea 2 o 3 comidas de la semana con lo que está en amarillo: así nada llega a rojo.',
    'Guarda los huevos en su cartón dentro de la nevera, no en la puerta: ahí la temperatura cambia mucho.'
  ];

  /* ---------- Utilidades ---------- */
  const lista = (nombres, max = 3) => {
    const n = nombres.map(x => `<b>${esc(x)}</b>`);
    if(n.length <= 1) return n.join('');
    if(n.length <= max) return n.slice(0, -1).join(', ') + ' y ' + n.at(-1);
    return n.slice(0, max).join(', ') + ` y ${n.length - max} más`;
  };
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  function resumen(){
    const act = activos().map(p => ({p, e: estado(p)})).sort((a, b) => a.e.dias - b.e.dias);
    return {
      total: act.length,
      vencidos: act.filter(x => x.e.dias < 0).map(x => x.p.nombre),
      urgentes: act.filter(x => x.e.dias >= 0 && x.e.nivel === 'rojo').map(x => x.p.nombre),
      pronto:   act.filter(x => x.e.nivel === 'amarillo').map(x => x.p.nombre)
    };
  }
  function tip(){
    if(tipsUsados.length >= TIPS.length) tipsUsados = [];
    const libres = TIPS.map((t, i) => i).filter(i => !tipsUsados.includes(i));
    const i = libres[Math.floor(Math.random() * libres.length)];
    tipsUsados.push(i);
    return TIPS.at(i);
  }

  /* ---------- Respuestas ---------- */
  function saludo(){
    const h = new Date().getHours();
    const hola = h < 12 ? 'Buenos días' : h < 18 ? 'Buenas tardes' : 'Buenas noches';
    const r = resumen();
    const nombre = esc(yo());
    if(!r.total){
      return {txt: `¡${hola}, ${nombre}! 👋 Soy ${NOMBRE}, tu asistente. Tu nevera está vacía: empecemos registrando lo que compraste.`,
              acciones: [['🧾 Escanear factura', 'escanear'], ['+ Agregar producto', 'nuevo']]};
    }
    if(r.urgentes.length || r.vencidos.length){
      let txt = `¡${hola}, ${nombre}! 👋 `;
      if(r.urgentes.length) txt += `Tienes ${plural(r.urgentes.length, 'producto que vence', 'productos que vencen')} hoy o mañana: ${lista(r.urgentes)}.`;
      if(r.vencidos.length) txt += ` ${r.urgentes.length ? 'Además, ' : ''}${plural(r.vencidos.length, 'producto ya venció', 'productos ya vencieron')}: ${lista(r.vencidos)}. Revísalos antes de consumirlos.`;
      const s = sugerencias()[0];
      if(s) txt += ` Con lo que vence puedes preparar <b>${esc(s.r.n)}</b> 🍳.`;
      return {txt, acciones: [['Ver prioridades', 'prioridades'], ['¿Qué cocino?', 'pregunta:cocinar']]};
    }
    if(r.pronto.length){
      return {txt: `¡${hola}, ${nombre}! 👋 Vas muy bien: nada vence hoy. En los próximos días vencen ${lista(r.pronto)}; planea usarlos pronto.`,
              acciones: [['¿Qué cocino?', 'pregunta:cocinar'], ['Dame un tip', 'pregunta:tip']]};
    }
    return {txt: `¡${hola}, ${nombre}! 👋 Todo en tu nevera está fresco 🎉. Tip del día: ${esc(tip())}`,
            acciones: [['Otro tip', 'pregunta:tip'], ['Ir a mi nevera', 'ir:inv']]};
  }

  const RESPUESTAS = {
    vencimientos(){
      const r = resumen();
      if(!r.total) return {txt: 'Todavía no tienes productos registrados.', acciones: [['+ Agregar producto', 'nuevo']]};
      const partes = [];
      if(r.vencidos.length) partes.push(`🔴 <b>Ya vencieron:</b> ${lista(r.vencidos, 5)}.`);
      if(r.urgentes.length) partes.push(`🔴 <b>Vencen hoy o mañana:</b> ${lista(r.urgentes, 5)}.`);
      if(r.pronto.length)   partes.push(`🟡 <b>Vencen pronto:</b> ${lista(r.pronto, 5)}.`);
      if(!partes.length) return {txt: `Nada está por vencer 🎉. Tus ${r.total} productos están en verde.`};
      return {txt: partes.join('<br>'), acciones: [['Ver prioridades', 'prioridades']]};
    },
    cocinar(){
      const sug = sugerencias().slice(0, 3);
      if(!sug.length) return {txt: 'Ahora mismo no tienes nada por vencer, así que no hay recetas urgentes. ¡Cocina lo que quieras! 😄'};
      const items = sug.map(s => `• <b>${esc(s.r.n)}</b> (${s.r.t} min) · aprovecha ${lista(s.usa, 2)}`).join('<br>');
      return {txt: `Te recomiendo, empezando por la que salva más comida:<br>${items}`, acciones: [['Ver recetas', 'ir:sal']]};
    },
    tip(){ return {txt: `💡 ${esc(tip())}`, acciones: [['Otro tip', 'pregunta:tip']]}; },
    factura(){
      return {txt: 'Para escanear una factura: toca <b>🧾 Escanear factura</b>, toma la foto derecha y con buena luz, revisa lo que leí, desmarca lo que no sea comida y toca <b>Guardar en inventario</b>.',
              acciones: [['🧾 Escanear ahora', 'escanear']]};
    },
    semaforo(){
      const a = db.ajustes;
      return {txt: `Así funciona el semáforo con tus ajustes:<br>🔴 <b>Urgente:</b> vence en ${a.rojo} día${a.rojo === 1 ? '' : 's'} o menos, o ya venció.<br>🟡 <b>Pronto:</b> vence en ${a.amarillo} días o menos.<br>🟢 <b>Bien:</b> le queda más tiempo.<br>Puedes cambiar los días en Perfil → Ajustes.`,
              acciones: [['Ir a Ajustes', 'ir:per']]};
    },
    compras(){
      const pend = db.compras.filter(c => !c.comprado).map(c => c.nombre);
      if(!pend.length) return {txt: 'Tu lista de compras está al día ✅. Si una receta necesita algo, toca “Añadir faltantes”.', acciones: [['Ir a compras', 'ir:com']]};
      return {txt: `Tienes ${plural(pend.length, 'cosa pendiente', 'cosas pendientes')} por comprar: ${lista(pend, 5)}.`, acciones: [['Ir a compras', 'ir:com']]};
    },
    impacto(){
      const cons = db.productos.filter(p => p.estado === 'consumido').length;
      const desc = db.productos.filter(p => p.estado === 'desechado').length;
      if(!cons && !desc) return {txt: 'Aún no hay historial. Cada vez que marques un producto como consumido o desechado lo voy contando.'};
      const pct = Math.round(cons / (cons + desc) * 100);
      const animo = pct >= 85 ? '¡Excelente! 🌱' : pct >= 60 ? 'Vas bien, se puede mejorar 💪' : 'Usemos el Modo Salvavidas para mejorar 🍲';
      return {txt: `Has aprovechado <b>${cons}</b> productos y desechado <b>${desc}</b>: salvaste el <b>${pct}%</b> de tu comida. ${animo}`};
    },
    plan(){
      const p = plan();
      if(pagado()) return {txt: `Tienes el plan <b>${esc(p.nombre)}</b>: productos, facturas y recetas sin límite. 💎`};
      return {txt: `Tienes el plan <b>Gratis</b>: hasta ${PLANES.gratis.productos} productos (usas ${activos().length}), ${PLANES.gratis.facturasMes} facturas al mes (usaste ${facturasEsteMes()}) y ${PLANES.gratis.recetas} recetas. El plan Hogar cuesta ${cop(PLANES.hogar.precio)} al mes.`,
              acciones: [['Ver planes', 'ir:per']]};
    },
    agregar(){
      return {txt: 'Para agregar un producto toca <b>+ Agregar</b> en Mi nevera. La fecha de compra y la fecha límite vienen con hoy: cambia la fecha límite por la del empaque o toca “💡 Sugerida” para usar una orientativa.',
              acciones: [['+ Agregar producto', 'nuevo']]};
    },
    ayuda(){
      return {txt: `Soy ${NOMBRE} 🌱 y puedo ayudarte con esto:<br>• Qué está por vencer<br>• Qué cocinar con eso<br>• Tips para conservar alimentos<br>• Cómo escanear facturas<br>• Tu lista de compras y tu impacto<br>Escríbeme o toca una de las opciones de abajo.`};
    },
    gracias(){ return {txt: '¡Con gusto! 💚 Aquí estoy si me necesitas.'}; },
    saludo(){ return saludo(); }
  };

  /* Reconoce la intención con palabras clave (sin tildes ni mayúsculas) */
  const INTENCIONES = [
    ['gracias',      /gracias|muy amable|genial|perfecto/],
    ['vencimientos', /venc|caduc|pronto|urgent|prioridad|se (me )?va a da|dañ/],
    ['cocinar',      /cocin|receta|comer|almuerz|cena|desayun|prepar|plato/],
    ['tip',          /tip|consejo|truco|conserv|guard|durar|dura/],
    ['factura',      /factura|escane|camara|foto|recibo|ticket/],
    ['semaforo',     /semaforo|color|rojo|amarillo|verde/],
    ['compras',      /compra|lista|mercado|super/],
    ['impacto',      /impacto|ahorr|desperdi|salv|estadistic|como voy/],
    ['plan',         /plan|premium|pago|precio|cuesta|gratis/],
    ['agregar',      /agreg|anad|registr|nuevo producto|como pongo/],
    ['saludo',       /^(hola|buen|hey|que tal|saludos)/],
    ['ayuda',        /ayuda|que puedes|que haces|quien eres|opciones/]
  ];
  function responder(texto){
    const t = norm(texto);
    const hit = INTENCIONES.find(([, re]) => re.test(t));
    if(hit) return RESPUESTAS[hit[0]]();
    return {txt: 'Mmm, eso todavía no lo sé responder 🤔. Prueba con una de estas opciones:'};
  }

  /* ---------- Interfaz ---------- */
  const CHIPS = [['¿Qué vence?', 'vencimientos'], ['¿Qué cocino?', 'cocinar'], ['Dame un tip', 'tip'],
                 ['Escanear factura', 'factura'], ['Mi impacto', 'impacto'], ['Semáforo', 'semaforo']];

  function crear(){
    if(document.getElementById('asis')) return;
    const root = document.createElement('div');
    root.id = 'asis';
    root.innerHTML = `
      <div class="asis-burbuja hidden" id="asis-burbuja" role="status" aria-live="polite">
        <img class="asis-cuerpo" src="${IMG}" alt="${NOMBRE}" width="76" height="93">
        <div class="asis-burbuja-cont">
          <button class="asis-x" data-asis="cerrarBurbuja" aria-label="Cerrar mensaje">✕</button>
          <div class="asis-burbuja-txt" id="asis-burbuja-txt" data-asis="abrir" title="Abrir el chat"></div>
          <div class="asis-acciones" id="asis-burbuja-acc"></div>
        </div>
      </div>
      <section class="asis-panel hidden" id="asis-panel" aria-label="Chat con ${NOMBRE}">
        <header class="asis-head">
          <img src="${CARA}" alt="" width="40" height="40">
          <div><b>${NOMBRE}</b><small>Tu asistente de cocina</small></div>
          <button class="asis-x" data-asis="cerrar" aria-label="Cerrar chat">✕</button>
        </header>
        <div class="asis-msgs" id="asis-msgs"></div>
        <div class="asis-chips">${CHIPS.map(([t, k]) => `<button class="chip" data-asis="pregunta:${k}">${t}</button>`).join('')}</div>
        <form class="asis-form" id="asis-form" autocomplete="off">
          <input id="asis-input" placeholder="Escríbele a ${NOMBRE}…" maxlength="160" aria-label="Mensaje para ${NOMBRE}">
          <button class="btn" type="submit" aria-label="Enviar">➤</button>
        </form>
      </section>
      <button class="asis-btn" id="asis-btn" data-asis="abrir" aria-label="Abrir el asistente ${NOMBRE}">
        <img src="${CARA}" alt="" width="60" height="60"><span class="asis-punto hidden" id="asis-punto"></span>
      </button>`;
    document.body.appendChild(root);

    root.addEventListener('click', e => {
      const b = e.target.closest('[data-asis]');
      if(!b) return;
      const [accion, valor] = b.dataset.asis.split(':');
      if(accion === 'abrir'){ abierto ? cerrar() : abrir(); return; }
      if(accion === 'cerrar'){ cerrar(); return; }
      if(accion === 'cerrarBurbuja'){ ocultarBurbuja(); return; }
      if(accion === 'pregunta'){
        const chip = CHIPS.find(c => c[1] === valor);
        if(!abierto) abrir();
        preguntar(chip ? chip[0] : b.textContent.trim(), () => RESPUESTAS[valor]());
        return;
      }
      ejecutar(accion, valor);
    });
    root.querySelector('#asis-form').addEventListener('submit', e => {
      e.preventDefault();
      const inp = document.getElementById('asis-input');
      const t = inp.value.trim();
      if(!t) return;
      inp.value = '';
      preguntar(t, () => responder(t));
    });
    document.addEventListener('keydown', e => { if(e.key === 'Escape'){ cerrar(); ocultarBurbuja(); } });
    /* Tocar cualquier otra parte de la app cierra el globo de saludo */
    document.addEventListener('click', e => { if(!e.target.closest('#asis')) ocultarBurbuja(); }, true);
  }

  /* Acciones que llevan a otra parte de la app */
  function ejecutar(accion, valor){
    ocultarBurbuja();
    if(accion === 'prioridades'){ cerrar(); filtro = 'rojo'; vista = 'inv'; render(); return; }
    if(accion === 'ir'){ cerrar(); vista = valor; render(); return; }
    if(accion === 'escanear'){ cerrar(); escanearFactura(); return; }
    if(accion === 'nuevo'){ cerrar(); pendienteCompra = null; abrirForm(); return; }
  }

  function agregarMensaje(m){
    mensajes.push(m);
    const cont = document.getElementById('asis-msgs');
    if(!cont) return;
    cont.insertAdjacentHTML('beforeend', htmlMensaje(m));
    cont.scrollTop = cont.scrollHeight;
  }
  function htmlMensaje(m){
    if(m.de === 'yo') return `<div class="asis-msg yo">${esc(m.txt)}</div>`;
    const acc = (m.acciones || []).map(([t, a]) => `<button class="btn peq sec" data-asis="${a}">${t}</button>`).join('');
    return `<div class="asis-fila"><img src="${CARA}" alt="" width="28" height="28"><div class="asis-msg">${m.txt}${acc ? `<div class="asis-acciones">${acc}</div>` : ''}</div></div>`;
  }
  function preguntar(texto, fn){
    agregarMensaje({de: 'yo', txt: texto});
    const cont = document.getElementById('asis-msgs');
    cont.insertAdjacentHTML('beforeend', `<div class="asis-fila" id="asis-escribiendo"><img src="${CARA}" alt="" width="28" height="28"><div class="asis-msg escribiendo"><span></span><span></span><span></span></div></div>`);
    cont.scrollTop = cont.scrollHeight;
    setTimeout(() => {
      document.getElementById('asis-escribiendo')?.remove();
      agregarMensaje({de: 'fresi', ...fn()});
    }, 450);
  }

  function abrir(){
    abierto = true;
    ocultarBurbuja();
    sinLeer = false; document.getElementById('asis-punto').classList.add('hidden');
    const panel = document.getElementById('asis-panel');
    document.getElementById('asis-msgs').innerHTML = mensajes.map(htmlMensaje).join('');
    panel.classList.remove('hidden');
    document.getElementById('asis').classList.add('abierto');
    const cont = document.getElementById('asis-msgs'); cont.scrollTop = cont.scrollHeight;
    if(window.matchMedia('(min-width: 900px)').matches) document.getElementById('asis-input').focus();
  }
  function cerrar(){
    abierto = false;
    document.getElementById('asis-panel')?.classList.add('hidden');
    document.getElementById('asis')?.classList.remove('abierto');
  }
  function mostrarBurbuja(m){
    document.getElementById('asis-burbuja-txt').innerHTML = m.txt;
    document.getElementById('asis-burbuja-acc').innerHTML = (m.acciones || []).map(([t, a]) => `<button class="btn peq ${a.startsWith('pregunta') ? 'sec' : ''}" data-asis="${a}">${t}</button>`).join('');
    document.getElementById('asis-burbuja').classList.remove('hidden');
    vistaDelSaludo = vista;
    clearTimeout(timerBurbuja);
    timerBurbuja = setTimeout(ocultarBurbuja, 15000);   // se va solo; el punto rojo queda
  }
  function ocultarBurbuja(){
    clearTimeout(timerBurbuja);
    document.getElementById('asis-burbuja')?.classList.add('hidden');
  }

  /* ---------- Conexión con app.js: se llama al final de cada render() ---------- */
  function alRender(){
    crear();
    if(!sesion){
      cerrar(); ocultarBurbuja(); clearTimeout(timerSaludo);
      saludadoPara = null; mensajes = [];
      return;
    }
    if(saludadoPara === sesion.correo){
      if(vistaDelSaludo && vista !== vistaDelSaludo) ocultarBurbuja();   // cambió de pantalla
      return;
    }
    /* Primera vez que se dibuja la app para este usuario: saluda */
    saludadoPara = sesion.correo;
    mensajes = [];
    clearTimeout(timerSaludo);
    timerSaludo = setTimeout(() => {
      if(!sesion) return;
      const m = {de: 'fresi', ...saludo()};
      agregarMensaje(m);
      if(!abierto){
        mostrarBurbuja(m);
        sinLeer = true; document.getElementById('asis-punto').classList.remove('hidden');
      }
    }, 900);
  }

  return {alRender, abrir, cerrar, responder, saludo};
})();
