/* Catálogo de referencia de Ferretería Molina.
   Las marcas son referenciales: el dueño confirma cuáles vende. Los precios se agregan después.

   PARA QUITAR un producto: borra su línea.
   PARA CAMBIAR UNA IMAGEN: reemplaza su archivo en img/productos o cambia la ruta de "foto".
   Las imágenes son renders hechos en Blender, no fotos del producto que vende la tienda. */

const CATEGORIAS = [
  ["obra",         "Obra"],
  ["gasfiteria",   "Gasfitería"],
  ["electricidad", "Electricidad"],
  ["pinturas",     "Pinturas"],
  ["herramientas", "Herramientas"],
  ["lluvias",      "Techos y lluvias"]
];

const PRODUCTOS = [
  /* Obra */
  {id:"cemento-sol",     foto:"img/productos/cemento-sol.webp", n:"Cemento Portland tipo I, 42.5 kg", m:"Pacasmayo",      c:"obra", u:"bolsa",   d:"bolsa",     k:["#C9CFD3","#C62F2F"]},
  {id:"cemento-extra",   foto:"img/productos/cemento-extra.webp", n:"Cemento Extraforte, 42.5 kg",      m:"Pacasmayo",      c:"obra", u:"bolsa",   d:"bolsa",     k:["#E6D3A3","#1F6FB2"]},
  {id:"fierro-12",       foto:"img/productos/fierro-12.webp", n:"Fierro corrugado 1/2\" x 9 m",     m:"Aceros Arequipa",c:"obra", u:"varilla", d:"fierro",    k:["#8D969C"]},
  {id:"fierro-38",       foto:"img/productos/fierro-38.webp", n:"Fierro corrugado 3/8\" x 9 m",     m:"SiderPerú",      c:"obra", u:"varilla", d:"fierro",    k:["#A7723F"]},
  {id:"alambre-16",      foto:"img/productos/alambre-16.webp", n:"Alambre recocido N° 16",           m:"Aceros Arequipa",c:"obra", u:"kilo",    d:"alambre",   k:["#6E757A"]},
  {id:"clavos-3",        foto:"img/productos/clavos-3.webp", n:"Clavos con cabeza de 3\"",         m:"",               c:"obra", u:"kilo",    d:"clavos",    k:["#B9C2C8"]},
  {id:"ladrillo-kk",     foto:"img/productos/ladrillo-kk.webp", n:"Ladrillo King Kong 18 huecos",     m:"",               c:"obra", u:"ciento",  d:"ladrillo",  k:["#D5693B"]},
  {id:"ladrillo-pand",   foto:"img/productos/ladrillo-pand.webp", n:"Ladrillo pandereta",               m:"",               c:"obra", u:"ciento",  d:"pandereta", k:["#E07F4A"]},
  {id:"yeso",            foto:"img/productos/yeso.webp", n:"Yeso de obra, 18 kg",              m:"Martell",        c:"obra", u:"bolsa",   d:"bolsa",     k:["#F4F1EA","#5B7C99"]},
  {id:"pegamento-ceram", foto:"img/productos/pegamento-ceram.webp", n:"Pegamento para cerámica, 25 kg",   m:"Chema",          c:"obra", u:"bolsa",   d:"bolsa",     k:["#D9DDD6","#E0912B"]},

  /* Gasfitería */
  {id:"tubo-agua",       foto:"img/productos/tubo-agua.webp", n:"Tubo PVC agua 1/2\" x 5 m",        m:"Pavco",          c:"gasfiteria", u:"tubo",   d:"tubo",    k:["#E9EEF0","#2C6FB7"]},
  {id:"tubo-desague",    foto:"img/productos/tubo-desague.webp", n:"Tubo PVC desagüe 4\" x 3 m",       m:"Pavco",          c:"gasfiteria", u:"tubo",   d:"tubo",    k:["#F08A2B","#B8601A"]},
  {id:"codo-12",         foto:"img/productos/codo-12.webp", n:"Codo PVC 1/2\" de 90°",            m:"Pavco",          c:"gasfiteria", u:"unidad", d:"codo",    k:["#E9EEF0"]},
  {id:"llave-paso",      foto:"img/productos/llave-paso.webp", n:"Llave de paso 1/2\"",              m:"",               c:"gasfiteria", u:"unidad", d:"valvula", k:["#D8A63C","#D33A2C"]},
  {id:"pegamento-pvc",   foto:"img/productos/pegamento-pvc.webp", n:"Pegamento para PVC, 1/4 galón",    m:"Oatey",          c:"gasfiteria", u:"tarro",  d:"tarro",   k:["#3F6FB5","#F2F4F5"]},
  {id:"teflon",          foto:"img/productos/teflon.webp", n:"Cinta teflón 1/2\"",               m:"",               c:"gasfiteria", u:"unidad", d:"cinta",   k:["#F7F8F8","#3D8DD1"]},
  {id:"cano",            foto:"img/productos/cano.webp", n:"Caño para lavadero",               m:"",               c:"gasfiteria", u:"unidad", d:"cano",    k:["#C3CCD2"]},
  {id:"tanque",          foto:"img/productos/tanque.webp", n:"Tanque de agua 1100 litros",       m:"Rotoplas",       c:"gasfiteria", u:"unidad", d:"tanque",  k:["#D9C9A3"]},

  /* Electricidad */
  {id:"cable-14",        foto:"img/productos/cable-14.webp", n:"Cable THW-90 14 AWG, 100 m",       m:"Indeco",         c:"electricidad", u:"rollo",  d:"cable",   k:["#D9362B"]},
  {id:"cable-12",        foto:"img/productos/cable-12.webp", n:"Cable THW-90 12 AWG, 100 m",       m:"Indeco",         c:"electricidad", u:"rollo",  d:"cable",   k:["#2B6FD0"]},
  {id:"interruptor",     foto:"img/productos/interruptor.webp", n:"Interruptor simple",               m:"Bticino",        c:"electricidad", u:"unidad", d:"interruptor", k:["#F5F6F4"]},
  {id:"tomacorriente",   foto:"img/productos/tomacorriente.webp", n:"Tomacorriente doble",              m:"Bticino",        c:"electricidad", u:"unidad", d:"toma",    k:["#F5F6F4"]},
  {id:"foco-led",        foto:"img/productos/foco-led.webp", n:"Foco LED de 9 W",                  m:"Philips",        c:"electricidad", u:"unidad", d:"foco",    k:["#FFE58A"]},
  {id:"termomagnetica",  foto:"img/productos/termomagnetica.webp", n:"Llave termomagnética 2 x 20 A",    m:"Bticino",        c:"electricidad", u:"unidad", d:"breaker", k:["#EEF0F1","#2C6FB7"]},
  {id:"cinta-aislante",  foto:"img/productos/cinta-aislante.webp", n:"Cinta aislante",                   m:"3M",             c:"electricidad", u:"rollo",  d:"cinta",   k:["#2B3236","#F3B61F"]},

  /* Pinturas */
  {id:"latex-galon",     foto:"img/productos/latex-galon.webp", n:"Pintura látex blanco, 1 galón",    m:"CPP",            c:"pinturas", u:"galón",  d:"galon",   k:["#F4F5F2","#1F7A6B"]},
  {id:"latex-balde",     foto:"img/productos/latex-balde.webp", n:"Pintura látex, balde de 4 galones",m:"Vencedor",       c:"pinturas", u:"balde",  d:"balde",   k:["#F2F3F0","#C93C2E"]},
  {id:"esmalte",         foto:"img/productos/esmalte.webp", n:"Esmalte sintético, 1 galón",       m:"CPP",            c:"pinturas", u:"galón",  d:"galon",   k:["#2E5AA8","#F2C230"]},
  {id:"rodillo",         foto:"img/productos/rodillo.webp", n:"Rodillo de 9\"",                   m:"",               c:"pinturas", u:"unidad", d:"rodillo", k:["#F1E9C9","#D9362B"]},
  {id:"brocha",          foto:"img/productos/brocha.webp", n:"Brocha de 3\"",                    m:"",               c:"pinturas", u:"unidad", d:"brocha",  k:["#C98F45","#3A2F27"]},
  {id:"lija",            foto:"img/productos/lija.webp", n:"Lija de agua",                     m:"",               c:"pinturas", u:"pliego", d:"lija",    k:["#6B5B4F","#C9A77C"]},

  /* Herramientas */
  {id:"martillo",        foto:"img/productos/martillo.webp", n:"Martillo de uña, 16 oz",           m:"Truper",         c:"herramientas", u:"unidad", d:"martillo",   k:["#8B949A","#E0912B"]},
  {id:"alicate",         foto:"img/productos/alicate.webp", n:"Alicate universal de 8\"",         m:"Stanley",        c:"herramientas", u:"unidad", d:"alicate",    k:["#8B949A","#F2C230"]},
  {id:"desarmadores",    foto:"img/productos/desarmadores.webp", n:"Juego de desarmadores",            m:"Stanley",        c:"herramientas", u:"juego",  d:"desarmador", k:["#F2C230","#2B3236"]},
  {id:"wincha",          foto:"img/productos/wincha.webp", n:"Wincha de 5 m",                    m:"Stanley",        c:"herramientas", u:"unidad", d:"wincha",     k:["#F6C21C","#2B3236"]},
  {id:"nivel",           foto:"img/productos/nivel.webp", n:"Nivel de 24\"",                    m:"Truper",         c:"herramientas", u:"unidad", d:"nivel",      k:["#F08A2B"]},
  {id:"pala",            foto:"img/productos/pala.webp", n:"Pala tipo cuchara",                m:"Truper",         c:"herramientas", u:"unidad", d:"pala",       k:["#7F898F","#C98F45"]},
  {id:"carretilla",      foto:"img/productos/carretilla.webp", n:"Carretilla buggy",                 m:"Truper",         c:"herramientas", u:"unidad", d:"carretilla", k:["#2F7DC4"]},
  {id:"badilejo",        foto:"img/productos/badilejo.webp", n:"Badilejo de albañil",              m:"Truper",         c:"herramientas", u:"unidad", d:"badilejo",   k:["#A8B1B7","#C98F45"]},

  /* Techos y lluvias */
  {id:"calamina",        foto:"img/productos/calamina.webp", n:"Calamina galvanizada",             m:"Aceros Arequipa",c:"lluvias", u:"plancha", d:"calamina", k:["#B7C3CA"]},
  {id:"fibrocemento",    foto:"img/productos/fibrocemento.webp", n:"Plancha de fibrocemento, gran onda",m:"Eternit",       c:"lluvias", u:"plancha", d:"calamina", k:["#C9C4BA"]},
  {id:"plastico",        foto:"img/productos/plastico.webp", n:"Plástico azul",                    m:"",               c:"lluvias", u:"metro",   d:"rollo",    k:["#2B6FD0"]},
  {id:"impermeabilizante",foto:"img/productos/impermeabilizante.webp", n:"Impermeabilizante para techo, 1 galón", m:"Chema",    c:"lluvias", u:"galón",   d:"galon",    k:["#9AA3A8","#C93C2E"]},
  {id:"silicona",        foto:"img/productos/silicona.webp", n:"Silicona en cartucho",             m:"Sika",           c:"lluvias", u:"unidad",  d:"silicona", k:["#F2F4F5","#C93C2E"]},
  {id:"botas",           foto:"img/productos/botas.webp", n:"Botas de jebe",                    m:"",               c:"lluvias", u:"par",     d:"botas",    k:["#2F3A40","#F2C230"]}
];

/* Lo que cuelga en el tablero de la portada */
const TABLERO = ["martillo","cable-14","latex-balde","alicate","wincha","rodillo","pala","codo-12","foco-led"];
