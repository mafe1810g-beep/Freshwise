/* =========================================================
   FRESHWISE · Base de datos local (IndexedDB)
   ---------------------------------------------------------
   Guarda en el navegador del dispositivo (celular o PC):
     · usuarios  → cuentas creadas en este dispositivo
     · datos     → nevera, compras, facturas y ajustes de cada usuario
     · meta      → sesión guardada ("mantener sesión iniciada")

   Las contraseñas NO se guardan en texto: se guarda un hash
   SHA-256 con sal, repetido miles de veces.

   Todo queda solo en este navegador. Si otra persona abre la app
   en su celular, su cuenta queda guardada en SU celular.
   ========================================================= */
const BD = (() => {
  const NOMBRE = 'freshwise-bd';
  const VERSION = 1;
  const ITERACIONES = 20000;
  let conexion = null;

  /* ---------- Conexión ---------- */
  function abrir(){
    if(conexion) return conexion;
    conexion = new Promise((ok, fail) => {
      if(!('indexedDB' in window)){ fail(new Error('Este navegador no soporta base de datos local')); return; }
      const req = indexedDB.open(NOMBRE, VERSION);
      req.onupgradeneeded = () => {
        const d = req.result;
        if(!d.objectStoreNames.contains('usuarios')) d.createObjectStore('usuarios', {keyPath:'correo'});
        if(!d.objectStoreNames.contains('datos'))    d.createObjectStore('datos',    {keyPath:'correo'});
        if(!d.objectStoreNames.contains('meta'))     d.createObjectStore('meta');
      };
      req.onsuccess = () => ok(req.result);
      req.onerror   = () => fail(req.error);
      req.onblocked = () => fail(new Error('Cierra otras pestañas de Freshwise y vuelve a intentar'));
    });
    conexion.catch(() => { conexion = null; });
    return conexion;
  }

  async function operar(almacen, modo, fn){
    const d = await abrir();
    return new Promise((ok, fail) => {
      const t = d.transaction(almacen, modo);
      const req = fn(t.objectStore(almacen));
      t.oncomplete = () => ok(req ? req.result : undefined);
      t.onerror = () => fail(t.error);
      t.onabort = () => fail(t.error || new Error('Operación cancelada'));
    });
  }
  const leer    = (a, k)    => operar(a, 'readonly',  s => s.get(k));
  const escribir = (a, v, k) => operar(a, 'readwrite', s => k === undefined ? s.put(v) : s.put(v, k));
  const borrar  = (a, k)    => operar(a, 'readwrite', s => s.delete(k));

  /* ---------- SHA-256 en JavaScript puro ----------
     Se usa en vez de crypto.subtle porque crypto.subtle solo existe
     en HTTPS o localhost, y desde el celular la app se abre por
     http://IP-del-PC:8080 */
  const K = new Uint32Array(64), H0 = new Uint32Array(8);
  (() => {
    const primos = [];
    for(let n = 2; primos.length < 64; n++) if(primos.every(p => n % p)) primos.push(n);
    const frac = x => Math.floor((x - Math.floor(x)) * 4294967296);
    primos.forEach((p, i) => { K[i] = frac(Math.cbrt(p)); if(i < 8) H0[i] = frac(Math.sqrt(p)); });
  })();

  function sha256(bytes){
    const H = H0.slice();
    const l = bytes.length, n = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(n); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(n - 8, Math.floor(l / 536870912));
    dv.setUint32(n - 4, (l * 8) >>> 0);
    const W = new Uint32Array(64);
    const rot = (x, r) => (x >>> r) | (x << (32 - r));
    for(let i = 0; i < n; i += 64){
      for(let t = 0; t < 16; t++) W[t] = dv.getUint32(i + t * 4);
      for(let t = 16; t < 64; t++){
        const x = W[t-15], y = W[t-2];
        W[t] = W[t-16] + (rot(x,7) ^ rot(x,18) ^ (x >>> 3)) + W[t-7] + (rot(y,17) ^ rot(y,19) ^ (y >>> 10));
      }
      let [a,b,c,d,e,f,g,h] = H;
      for(let t = 0; t < 64; t++){
        const t1 = (h + (rot(e,6) ^ rot(e,11) ^ rot(e,25)) + ((e & f) ^ (~e & g)) + K[t] + W[t]) | 0;
        const t2 = ((rot(a,2) ^ rot(a,13) ^ rot(a,22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0]+=a; H[1]+=b; H[2]+=c; H[3]+=d; H[4]+=e; H[5]+=f; H[6]+=g; H[7]+=h;
    }
    const out = new Uint8Array(32), ov = new DataView(out.buffer);
    H.forEach((v, i) => ov.setUint32(i * 4, v));
    return out;
  }

  const texto = s => new TextEncoder().encode(s);
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  const desdeHex = s => new Uint8Array(s.match(/../g).map(x => parseInt(x, 16)));

  function nuevaSal(){
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    return hex(b);
  }
  function hashClave(clave, salHex){
    const sal = desdeHex(salHex);
    let h = sha256(new Uint8Array([...sal, ...texto(clave)]));
    const buf = new Uint8Array(32 + sal.length);
    for(let i = 0; i < ITERACIONES; i++){ buf.set(h); buf.set(sal, 32); h = sha256(buf); }
    return hex(h);
  }
  /* Comparación en tiempo constante */
  function iguales(a, b){
    if(a.length !== b.length) return false;
    let r = 0; for(let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return r === 0;
  }
  const normCorreo = c => String(c || '').trim().toLowerCase();

  /* ---------- API pública ---------- */
  return {
    abrir,
    sha256Hex: s => hex(sha256(texto(s))),

    /* Usuarios */
    async crearUsuario({nombre, correo, clave}){
      correo = normCorreo(correo);
      if(await leer('usuarios', correo)) throw new Error('Ya existe una cuenta con ese correo en este dispositivo');
      const sal = nuevaSal();
      const usuario = {correo, nombre: String(nombre).trim(), sal, hash: hashClave(clave, sal), creado: new Date().toISOString()};
      await escribir('usuarios', usuario);
      return {correo: usuario.correo, nombre: usuario.nombre};
    },
    async verificar(correo, clave){
      const u = await leer('usuarios', normCorreo(correo));
      if(!u || !iguales(hashClave(clave, u.sal), u.hash)) return null;
      return {correo: u.correo, nombre: u.nombre};
    },
    async obtenerUsuario(correo){
      const u = await leer('usuarios', normCorreo(correo));
      return u ? {correo: u.correo, nombre: u.nombre} : null;
    },
    /* Carga una cuenta ya preparada (con su hash) sin recalcularlo; usado por las cuentas demo */
    async importarUsuario(u){
      if(await leer('usuarios', normCorreo(u.correo))) return false;
      await escribir('usuarios', {...u, correo: normCorreo(u.correo)});
      return true;
    },
    hashClave,
    async eliminarUsuario(correo){
      correo = normCorreo(correo);
      await borrar('usuarios', correo);
      await borrar('datos', correo);
    },

    /* Datos de la app por usuario */
    async leerDatos(correo){
      const r = await leer('datos', normCorreo(correo));
      return r ? r.datos : null;
    },
    guardarDatos(correo, datos){
      return escribir('datos', {correo: normCorreo(correo), datos, actualizado: new Date().toISOString()});
    },

    /* Valores sueltos (marcas internas) */
    leerMeta:   k => leer('meta', k),
    guardarMeta: (k, v) => escribir('meta', v, k),

    /* Sesión recordada */
    leerSesion:   () => leer('meta', 'sesion'),
    guardarSesion: s => escribir('meta', s, 'sesion'),
    borrarSesion: () => borrar('meta', 'sesion')
  };
})();
