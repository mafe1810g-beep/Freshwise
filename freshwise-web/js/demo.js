/* =========================================================
   FRESHWISE · Cuentas de demostración
   ---------------------------------------------------------
   La primera vez que se abre la app en un dispositivo se crean
   estas cuentas con datos de ejemplo (personas ficticias).

     laura.gomez@freshwise.app       Laura2026   Plan Hogar  · 3 integrantes
     carlos.mejia@freshwise.app      Carlos2026  Plan Gratis · vive solo
     valentina.ospina@freshwise.app  Valen2026   Hogar Anual · 2 integrantes

   Las fechas se guardan relativas al día en que se crean y se
   "corren" solas cada día, para que la nevera siempre tenga
   productos por vencer y no aparezca todo vencido.
   ========================================================= */
const DEMO = (() => {
  const VERSION = 'demo-v1';

  /* ---------- utilidades de fecha (independientes de app.js) ---------- */
  const pad = n => String(n).padStart(2, '0');
  const isoD = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const hoy = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const dia = n => { const d = hoy(); d.setDate(d.getDate() + n); return isoD(d); };
  let paso = 0;
  const momento = (diasAtras, hora) => {
    const [h, m] = hora.split(':').map(Number);
    const d = hoy(); d.setDate(d.getDate() - diasAtras); d.setHours(h, m, 0, 0);
    /* Nunca en el futuro: si la hora aún no llega hoy, se ubica unos minutos atrás */
    const limite = Date.now() - (++paso) * 23 * 60000;
    return new Date(Math.min(d.getTime(), limite)).toISOString();
  };

  /* ---------- Cuentas (contraseña guardada como hash) ---------- */
  const USUARIOS = [
    {correo:'laura.gomez@freshwise.app', nombre:'Laura Gómez',
     sal:'da4cbad2bf729fc23e118bcfde101d40', hash:'8b5b70f81906e792b4938a94f6bdbe959b0e728654efc0a863921052ac8ddef2'},
    {correo:'carlos.mejia@freshwise.app', nombre:'Carlos Mejía',
     sal:'4d0d41f4e09c083c4587566ac3f0a7d0', hash:'fa12e65113f4a61329793c52ecce514d2dcedb2c36c8cb701efdbf5f62fee617'},
    {correo:'valentina.ospina@freshwise.app', nombre:'Valentina Ospina',
     sal:'f8fd300d992f421464c9e701cc6ecebd', hash:'c78891bd82fd973d4493cc26e9c58392c7b9a1995c0b57daeb59bc4ed967dd79'}
  ];

  /* ---------- Datos de cada hogar ----------
     Producto: [nombre, categoría, cantidad, unidad, ubicación, tipo, díasDesdeCompra, díasParaVencer, quién, estado, factura, notas]
     estado: a = activo · c = consumido · d = desechado
     Factura:  [clave, tienda, díasAtrás, total, [[producto, cant, precio], …]]
     Compra:   [nombre, quién, comprado]
     Actividad:[díasAtrás, hora, quién, ícono, texto]  */
  const HOGARES = {
    'laura.gomez@freshwise.app': {
      plan:'hogar',
      hogar:{nombre:'Casa Gómez Ruiz', miembros:[
        {nombre:'Laura', rol:'Administra el hogar'},
        {nombre:'Andrés', rol:'Pareja'},
        {nombre:'Sofía', rol:'Hija'}]},
      productos:[
        ['Tomate chonto','Verdura y hortaliza',6,'unidad','Nevera','vencimiento',-4,0,'Andrés','a','exito'],
        ['Pechuga de pollo','Carne, pollo y pescado',750,'g','Nevera','vencimiento',-2,1,'Laura','a','d1','Para el almuerzo del domingo'],
        ['Espinaca baby','Verdura y hortaliza',1,'paquete','Nevera','vencimiento',-3,1,'Laura','a','exito'],
        ['Aguacate Hass','Fruta',3,'unidad','Ambiente','vencimiento',-3,2,'Andrés','a','exito'],
        ['Fresas','Fruta',500,'g','Nevera','vencimiento',-1,2,'Sofía','a','carulla'],
        ['Leche deslactosada','Lácteos',2,'l','Nevera','preferente',-5,3,'Sofía','a'],
        ['Banano','Fruta',6,'unidad','Ambiente','vencimiento',-2,3,'Laura','a','d1'],
        ['Pan tajado integral','Pan y panadería',1,'paquete','Despensa','vencimiento',-1,4,'Sofía','a','carulla'],
        ['Queso campesino','Lácteos',500,'g','Nevera','vencimiento',-1,6,'Andrés','a','carulla'],
        ['Limón Tahití','Fruta',8,'unidad','Nevera','vencimiento',-4,6,'Laura','a','exito'],
        ['Cebolla cabezona','Verdura y hortaliza',1,'kg','Despensa','vencimiento',-4,8,'Andrés','a','exito'],
        ['Yogur griego','Lácteos',4,'unidad','Nevera','preferente',-2,9,'Sofía','a','d1'],
        ['Zanahoria','Verdura y hortaliza',500,'g','Nevera','vencimiento',-4,9,'Laura','a','exito'],
        ['Papa pastusa','Verdura y hortaliza',2,'kg','Despensa','vencimiento',-4,10,'Andrés','a','exito'],
        ['Ajo','Verdura y hortaliza',2,'unidad','Despensa','vencimiento',-10,15,'Laura','a'],
        ['Huevos AA','Huevos',18,'unidad','Nevera','vencimiento',-4,17,'Laura','a','exito'],
        ['Filete de tilapia','Carne, pollo y pescado',2,'unidad','Congelador','vencimiento',-10,60,'Andrés','a'],
        ['Arveja congelada','Congelados',500,'g','Congelador','preferente',-15,90,'Laura','a'],
        ['Arroz Diana','Granos, pastas y empacados',2,'kg','Despensa','preferente',-20,200,'Laura','a','ara'],
        ['Pasta spaghetti','Granos, pastas y empacados',500,'g','Despensa','preferente',-20,300,'Andrés','a','ara'],
        /* historial */
        ['Mora de Castilla','Fruta',500,'g','Nevera','vencimiento',-9,-2,'Sofía','d','plaza'],
        ['Lechuga crespa','Verdura y hortaliza',1,'unidad','Nevera','vencimiento',-12,-5,'Andrés','d','plaza'],
        ['Crema de leche','Lácteos',1,'unidad','Nevera','preferente',-25,-6,'Laura','d','ara'],
        ['Mango Tommy','Fruta',3,'unidad','Ambiente','vencimiento',-8,-1,'Sofía','c','plaza'],
        ['Carne molida','Carne, pollo y pescado',500,'g','Nevera','vencimiento',-6,-4,'Andrés','c','plaza'],
        ['Pimentón rojo','Verdura y hortaliza',2,'unidad','Nevera','vencimiento',-9,-2,'Laura','c','plaza'],
        ['Leche entera','Lácteos',1,'l','Nevera','preferente',-12,-3,'Sofía','c','ara'],
        ['Arepas de maíz','Pan y panadería',1,'paquete','Nevera','vencimiento',-7,-2,'Andrés','c'],
        ['Piña Golden','Fruta',1,'unidad','Ambiente','vencimiento',-10,-4,'Sofía','c','plaza'],
        ['Pepino cohombro','Verdura y hortaliza',2,'unidad','Nevera','vencimiento',-11,-5,'Laura','c','plaza'],
        ['Salchichas','Carne, pollo y pescado',1,'paquete','Nevera','vencimiento',-14,-6,'Andrés','c','ara'],
        ['Banano','Fruta',5,'unidad','Ambiente','vencimiento',-13,-7,'Laura','c','ara'],
        ['Yogur de fresa','Lácteos',6,'unidad','Nevera','preferente',-16,-3,'Sofía','c','ara'],
        ['Tomate de árbol','Fruta',6,'unidad','Nevera','vencimiento',-9,-3,'Laura','c','plaza'],
        ['Huevos AA','Huevos',12,'unidad','Nevera','vencimiento',-25,-4,'Andrés','c','ara']
      ],
      facturas:[
        ['exito','Éxito Unicentro',4,96300,[['Tomate chonto',6,5400],['Espinaca baby',1,6900],['Aguacate Hass',3,10500],['Limón Tahití',8,4200],['Cebolla cabezona',1,4800],['Zanahoria',1,2900],['Papa pastusa',2,7600],['Huevos AA',18,21900],['Aceite de girasol',1,17900],['Café molido',1,14200]]],
        ['d1','Tiendas D1',2,38450,[['Pechuga de pollo',1,16950],['Banano',6,4200],['Yogur griego',4,11600],['Servilletas',1,5700]]],
        ['carulla','Carulla Calle 85',1,47800,[['Fresas',1,9900],['Pan tajado integral',1,8900],['Queso campesino',1,13800],['Galletas de avena',1,15200]]],
        ['plaza','Plaza de mercado Paloquemao',12,52000,[['Mora de Castilla',1,6000],['Lechuga crespa',1,3000],['Mango Tommy',3,7500],['Carne molida',1,14500],['Pimentón rojo',2,4000],['Piña Golden',1,6000],['Pepino cohombro',2,3000],['Tomate de árbol',6,8000]]],
        ['ara','Tiendas Ara',26,71240,[['Arroz Diana',2,9800],['Pasta spaghetti',1,3990],['Crema de leche',1,4650],['Leche entera',1,4300],['Salchichas',1,8900],['Banano',5,3500],['Yogur de fresa',6,12800],['Huevos AA',12,13200],['Papel higiénico',1,10100]]]
      ],
      compras:[
        ['Avena en hojuelas','Laura',false],
        ['Mango Tommy','Sofía',false],
        ['Pimentón rojo','Andrés',false],
        ['Mantequilla','Laura',false],
        ['Café molido','Andrés',true]
      ],
      actividad:[
        [0,'07:42','Sofía','🥛','tomó lo último del yogur de fresa'],
        [0,'07:15','Laura','✅','marcó como consumido "Huevos AA"'],
        [1,'19:30','Andrés','✅','marcó como consumido "Carne molida"'],
        [1,'18:05','Laura','🧾','escaneó una factura de Carulla Calle 85 · 3 productos'],
        [1,'18:02','Sofía','🛒','añadió "Mango Tommy" a la lista de compras'],
        [2,'20:10','Andrés','🗑️','desechó "Lechuga crespa"'],
        [2,'12:40','Laura','🧾','escaneó una factura de Tiendas D1 · 3 productos'],
        [3,'21:15','Laura','🍲','cocinó Tortilla de papa y cebolla con lo que vencía'],
        [3,'09:00','Andrés','🛒','añadió "Pimentón rojo" a la lista de compras'],
        [4,'17:20','Andrés','🧾','escaneó una factura de Éxito Unicentro · 8 productos'],
        [5,'08:10','Sofía','🗑️','desechó "Mora de Castilla"'],
        [6,'13:45','Laura','👋','invitó a Sofía al hogar']
      ]
    },

    'carlos.mejia@freshwise.app': {
      plan:'gratis',
      hogar:{nombre:'Apartamento de Carlos', miembros:[{nombre:'Carlos', rol:'Administra el hogar'}]},
      productos:[
        ['Banano','Fruta',3,'unidad','Ambiente','vencimiento',-6,-1,'Carlos','a','ara'],
        ['Salchichas Zenú','Carne, pollo y pescado',1,'paquete','Nevera','vencimiento',-5,0,'Carlos','a','ara'],
        ['Arepas de maíz','Pan y panadería',1,'paquete','Nevera','vencimiento',-3,1,'Carlos','a','ara','Las de queso'],
        ['Tomate chonto','Verdura y hortaliza',3,'unidad','Nevera','vencimiento',-3,1,'Carlos','a','ara'],
        ['Leche entera','Lácteos',1,'l','Nevera','preferente',-4,2,'Carlos','a','ara'],
        ['Cebolla larga','Verdura y hortaliza',250,'g','Nevera','vencimiento',-3,4,'Carlos','a','ara'],
        ['Queso mozzarella tajado','Lácteos',250,'g','Nevera','vencimiento',-3,5,'Carlos','a','ara'],
        ['Huevos AA','Huevos',12,'unidad','Nevera','vencimiento',-3,12,'Carlos','a','ara'],
        ['Pollo apanado','Congelados',1,'paquete','Congelador','preferente',-12,45,'Carlos','a'],
        ['Café molido','Granos, pastas y empacados',250,'g','Despensa','preferente',-12,120,'Carlos','a'],
        ['Pasta corta','Granos, pastas y empacados',500,'g','Despensa','preferente',-20,150,'Carlos','a','olimpica'],
        ['Arroz','Granos, pastas y empacados',1,'kg','Despensa','preferente',-20,180,'Carlos','a','olimpica'],
        ['Atún en lata','Granos, pastas y empacados',3,'unidad','Despensa','preferente',-20,400,'Carlos','a','olimpica'],
        /* historial */
        ['Pan tajado','Pan y panadería',1,'paquete','Despensa','vencimiento',-14,-8,'Carlos','d','olimpica'],
        ['Jamón de cerdo','Carne, pollo y pescado',1,'paquete','Nevera','vencimiento',-18,-9,'Carlos','d','olimpica'],
        ['Leche entera','Lácteos',1,'l','Nevera','preferente',-18,-10,'Carlos','c','olimpica'],
        ['Huevos AA','Huevos',12,'unidad','Nevera','vencimiento',-20,-2,'Carlos','c','olimpica'],
        ['Papa criolla','Verdura y hortaliza',500,'g','Despensa','vencimiento',-19,-12,'Carlos','c','olimpica'],
        ['Gaseosa','Otros',1,'unidad','Nevera','preferente',-19,-14,'Carlos','c','olimpica']
      ],
      facturas:[
        ['ara','Tiendas Ara',1,41750,[['Banano',3,2100],['Salchichas Zenú',1,7900],['Arepas de maíz',1,5200],['Tomate chonto',3,2400],['Leche entera',1,4300],['Cebolla larga',1,1950],['Queso mozzarella tajado',1,8900],['Huevos AA',12,9000]]],
        ['olimpica','Olímpica',21,48600,[['Pasta corta',1,3200],['Arroz',1,4900],['Atún en lata',3,15900],['Pan tajado',1,5400],['Jamón de cerdo',1,7200],['Leche entera',1,4100],['Huevos AA',12,8900],['Papa criolla',1,3100],['Gaseosa',1,3900]]]
      ],
      compras:[
        ['Aceite','Carlos',false],
        ['Pan tajado','Carlos',false],
        ['Detergente','Carlos',true]
      ],
      actividad:[
        [0,'08:20','Carlos','✅','marcó como consumido "Pan tajado"'],
        [1,'19:48','Carlos','🧾','escaneó una factura de Tiendas Ara · 8 productos'],
        [3,'21:30','Carlos','🍲','cocinó Arepa con huevo con lo que vencía'],
        [8,'07:55','Carlos','🗑️','desechó "Jamón de cerdo"'],
        [12,'10:00','Carlos','👋','creó su cuenta en Freshwise']
      ]
    },

    'valentina.ospina@freshwise.app': {
      plan:'anual',
      ajustes:{amarillo:4, rojo:1},
      hogar:{nombre:'Apto 502 · Chapinero', miembros:[
        {nombre:'Valentina', rol:'Administra el hogar'},
        {nombre:'Juliana', rol:'Compañera de apartamento'}]},
      productos:[
        ['Espinaca','Verdura y hortaliza',1,'paquete','Nevera','vencimiento',-4,1,'Juliana','a','carulla'],
        ['Pepino cohombro','Verdura y hortaliza',2,'unidad','Nevera','vencimiento',-5,1,'Valentina','a','plaza'],
        ['Mango Tommy','Fruta',2,'unidad','Ambiente','vencimiento',-4,2,'Valentina','a','plaza'],
        ['Pan de masa madre','Pan y panadería',1,'unidad','Despensa','vencimiento',-2,2,'Juliana','a'],
        ['Yogur natural','Lácteos',1,'l','Nevera','preferente',-6,2,'Valentina','a','carulla'],
        ['Brócoli','Verdura y hortaliza',1,'unidad','Nevera','vencimiento',-3,3,'Juliana','a','plaza'],
        ['Pimentón amarillo','Verdura y hortaliza',2,'unidad','Nevera','vencimiento',-3,4,'Valentina','a','plaza'],
        ['Tomate cherry','Verdura y hortaliza',250,'g','Nevera','vencimiento',-3,5,'Juliana','a','carulla'],
        ['Fresas','Fruta',250,'g','Nevera','vencimiento',-1,3,'Juliana','a','plaza'],
        ['Limón Tahití','Fruta',6,'unidad','Nevera','vencimiento',-5,8,'Valentina','a','plaza'],
        ['Huevos campesinos','Huevos',15,'unidad','Nevera','vencimiento',-5,14,'Valentina','a','carulla'],
        ['Bebida de almendras','Lácteos',1,'l','Despensa','preferente',-10,40,'Juliana','a','pricesmart'],
        ['Pechuga de pollo','Carne, pollo y pescado',1,'kg','Congelador','vencimiento',-10,50,'Valentina','a','pricesmart'],
        ['Salmón','Carne, pollo y pescado',2,'unidad','Congelador','vencimiento',-10,55,'Valentina','a','pricesmart'],
        ['Avena en hojuelas','Granos, pastas y empacados',1,'kg','Despensa','preferente',-10,160,'Juliana','a','pricesmart'],
        ['Quinua','Granos, pastas y empacados',500,'g','Despensa','preferente',-10,240,'Valentina','a','pricesmart'],
        ['Almendras','Granos, pastas y empacados',400,'g','Despensa','preferente',-10,120,'Juliana','a','pricesmart'],
        /* historial */
        ['Aguacate Hass','Fruta',2,'unidad','Ambiente','vencimiento',-9,-3,'Valentina','c','plaza'],
        ['Kiwi','Fruta',4,'unidad','Nevera','vencimiento',-12,-4,'Juliana','c','plaza'],
        ['Champiñones','Verdura y hortaliza',250,'g','Nevera','vencimiento',-11,-5,'Valentina','c','carulla'],
        ['Yogur natural','Lácteos',1,'l','Nevera','preferente',-20,-6,'Juliana','c'],
        ['Banano','Fruta',5,'unidad','Ambiente','vencimiento',-13,-7,'Valentina','c'],
        ['Arándanos','Fruta',125,'g','Nevera','vencimiento',-13,-6,'Juliana','d']
      ],
      facturas:[
        ['plaza','Plaza de mercado de Chapinero',5,41500,[['Pepino cohombro',2,3000],['Mango Tommy',2,5000],['Brócoli',1,4500],['Pimentón amarillo',2,5000],['Fresas',1,6000],['Limón Tahití',6,3000],['Aguacate Hass',2,7000],['Kiwi',4,8000]]],
        ['carulla','Carulla Express',6,58300,[['Espinaca',1,6900],['Yogur natural',1,13500],['Tomate cherry',1,7900],['Huevos campesinos',15,18900],['Champiñones',1,11100]]],
        ['pricesmart','PriceSmart',10,214700,[['Bebida de almendras',1,24900],['Pechuga de pollo',1,32900],['Salmón',2,68900],['Avena en hojuelas',1,18500],['Quinua',1,26500],['Almendras',1,43000]]]
      ],
      compras:[
        ['Kale','Valentina',false],
        ['Arándanos','Juliana',false],
        ['Garbanzos','Valentina',false],
        ['Té verde','Juliana',true]
      ],
      actividad:[
        [0,'06:50','Valentina','✅','marcó como consumido "Yogur natural"'],
        [1,'20:15','Juliana','🛒','añadió "Arándanos" a la lista de compras'],
        [2,'13:10','Valentina','🍲','cocinó Ensalada de aguacate y tomate con lo que vencía'],
        [5,'11:30','Valentina','🧾','escaneó una factura de Plaza de mercado de Chapinero · 8 productos'],
        [6,'18:40','Juliana','🧾','escaneó una factura de Carulla Express · 5 productos'],
        [7,'21:00','Juliana','🗑️','desechó "Arándanos"'],
        [9,'10:20','Valentina','💎','activó el plan Hogar Anual']
      ]
    }
  };

  /* ---------- Construye los datos de la app para un hogar ---------- */
  let contador = 0;
  const id = p => p + '-' + (++contador).toString(36) + Math.random().toString(36).slice(2, 6);

  function construir(def){
    const facId = {};
    const facturas = def.facturas.map(([clave, tienda, diasAtras, total, items]) => {
      facId[clave] = id('f');
      return {id: facId[clave], fecha: dia(-diasAtras), tienda, total,
              items: items.map(([nombre, cantidad, precio]) => ({nombre, cantidad, precio, categoria:'Otros'})), demo:true};
    });
    const productos = def.productos.map(([nombre, categoria, cantidad, unidad, ubicacion, tipo, compra, vence, por, est, fac, notas]) => ({
      id: id('p'), nombre, categoria, cantidad, unidad, ubicacion, tipo,
      fechaCompra: dia(compra), fecha: dia(vence), notas: notas || '', por,
      estado: {a:'activo', c:'consumido', d:'desechado'}[est],
      ...(fac ? {factura: facId[fac]} : {})
    }));
    /* Las facturas con la misma categoría que el producto que generaron */
    facturas.forEach(f => f.items.forEach(it => {
      const p = productos.find(x => x.nombre === it.nombre);
      if(p) it.categoria = p.categoria;
    }));
    return {
      productos, facturas,
      compras: def.compras.map(([nombre, por, comprado]) => ({id: id('c'), nombre, por, comprado})),
      actividad: def.actividad.map(([d, h, quien, ic, txt]) => ({id: id('a'), ts: momento(d, h), quien, ic, txt})),
      hogar: JSON.parse(JSON.stringify(def.hogar)),
      ajustes: Object.assign({amarillo:3, rojo:1}, def.ajustes),
      plan: def.plan,
      demo: true,
      demoBase: isoD(hoy())
    };
  }

  /* ---------- Corre todas las fechas para que la demo siga "viva" ---------- */
  function refrescar(datos){
    if(!datos || !datos.demo || !datos.demoBase) return false;
    const [y, m, d] = datos.demoBase.split('-').map(Number);
    const delta = Math.round((hoy() - new Date(y, m - 1, d)) / 86400000);
    if(delta <= 0) return false;
    const mover = s => { const [a, b, c] = s.split('-').map(Number); const x = new Date(a, b - 1, c + delta); return isoD(x); };
    datos.productos.forEach(p => { p.fecha = mover(p.fecha); p.fechaCompra = mover(p.fechaCompra); });
    datos.facturas.forEach(f => { f.fecha = mover(f.fecha); });
    (datos.actividad || []).forEach(a => { const t = new Date(a.ts); t.setDate(t.getDate() + delta); a.ts = t.toISOString(); });
    datos.demoBase = isoD(hoy());
    return true;
  }

  /* ---------- Crea las cuentas una sola vez por dispositivo ---------- */
  async function sembrar(){
    if(await BD.leerMeta(VERSION)) return;
    for(const u of USUARIOS){
      const nueva = await BD.importarUsuario({...u, creado: momento(30, '09:00')});
      if(nueva) await BD.guardarDatos(u.correo, construir(HOGARES[u.correo]));
    }
    await BD.guardarMeta(VERSION, {fecha: new Date().toISOString()});
  }

  /* Datos de ejemplo para el botón "Cargar ejemplo" de cualquier cuenta */
  function ejemplo(miembros){
    const base = construir(HOGARES['laura.gomez@freshwise.app']);
    const nombres = (miembros && miembros.length ? miembros : [{nombre:'Yo'}]).map(m => m.nombre);
    const quien = i => nombres[i % nombres.length];
    const mapa = {Laura:0, 'Andrés':1, 'Sofía':2};
    const cambiar = o => { if(o.por in mapa) o.por = quien(mapa[o.por]); if(o.quien in mapa) o.quien = quien(mapa[o.quien]); };
    base.productos.forEach(cambiar); base.compras.forEach(cambiar); base.actividad.forEach(cambiar);
    base.actividad = base.actividad.filter(a => !/invitó/.test(a.txt));
    return base;
  }

  return {sembrar, refrescar, ejemplo, construir};
})();
