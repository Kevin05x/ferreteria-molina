/* Ilustraciones propias (SVG, 96x96). Cada función recibe [color1, color2]. */
const L = "#12201C"; // contorno
const r = (x,y,w,h,f,rx=2,extra="") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
const c = (x,y,rad,f,extra="") => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${extra}/>`;
const p = (d,f,extra="") => `<path d="${d}" fill="${f}" ${extra}/>`;
const linea = (d,w=2.5,col=L) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
/* trazo grueso de color con contorno */
const grueso = (d,col,w) => linea(d,w+5) + linea(d,w,col);

const DIBUJOS = {
  bolsa: ([a,b]) => p("M24 14 q24-7 48 0 l-4 6 4 58 q-24 9-48 0 l4-58z",a) + p("M27 40 h42 v22 h-42z",b) +
    linea("M28 20 q20 5 40 0") + linea("M36 49 h24 M40 55 h16",3,"#fff"),
  fierro: ([a]) => [0,1,2].map(i => { const y=i*13;
      return grueso(`M14 ${56+y-13} L76 ${16+y}`,a,7) +
        [0,1,2,3,4].map(j => linea(`M${22+j*12} ${47+y-j*7.7-13+13-4} l6 7`,1.8)).join(""); }).join(""),
  alambre: ([a]) => [30,23,16].map(rad => `<ellipse cx="48" cy="50" rx="${rad+6}" ry="${rad}" fill="none" stroke="${L}" stroke-width="7"/><ellipse cx="48" cy="50" rx="${rad+6}" ry="${rad}" fill="none" stroke="${a}" stroke-width="3"/>`).join("") +
    r(42,14,12,12,"#FF6A1A",2),
  clavos: ([a]) => [[30,20,-22],[48,16,0],[66,20,22]].map(([x,y,g]) =>
      `<g transform="rotate(${g} ${x} 48)">` + r(x-3,y+4,6,48,a,1) + p(`M${x-3} ${y+52} l3 12 3-12z`,a) + r(x-9,y-2,18,7,a,2) + `</g>`).join(""),
  ladrillo: ([a]) => p("M10 40 l20-14 56 0 -18 14z","#E8895A") + p("M68 40 l18-14 v28 l-18 16z","#A94B27") + r(10,40,58,30,a,1) +
    [0,1,2,3].map(i => r(16+i*13,46,8,7,"#7C3218",2) + r(16+i*13,57,8,7,"#7C3218",2)).join(""),
  pandereta: ([a]) => p("M14 34 l18-12 52 0 -18 12z","#F09A68") + p("M66 34 l18-12 v40 l-18 14z","#B5562E") + r(14,34,52,42,a,1) +
    [0,1].map(i => [0,1].map(j => r(20+i*23,41+j*17,18,12,"#86391C",2)).join("")).join(""),
  tubo: ([a,b]) => `<g transform="rotate(-38 48 48)">` + r(8,36,70,24,a,3) + r(62,33,18,30,a,3) +
    `<ellipse cx="80" cy="48" rx="7" ry="15" fill="${b}"/>` + linea("M16 43 h38",3,b) + `</g>`,
  codo: ([a]) => grueso("M28 82 V50 Q28 28 52 28 H82",a,24) + r(12,66,32,14,a,3) + r(68,12,14,32,a,3),
  valvula: ([a,b]) => r(8,52,80,22,a,4) + r(8,48,14,30,a,3) + r(74,48,14,30,a,3) + r(38,40,20,34,a,5) +
    r(43,26,10,16,a,1) + p("M22 16 h50 q8 0 8 7 t-8 7 h-50 q-8 0-8-7 t8-7z",b),
  tarro: ([a,b]) => r(22,30,52,56,a,7) + r(32,14,32,18,"#F2C230",3) + r(22,46,52,24,b,0) +
    linea("M32 56 h32 M38 63 h20",3,a) + linea("M38 14 v18 M48 14 v18 M58 14 v18",1.8),
  cinta: ([a,b]) => c(48,48,34,a) + c(48,48,16,b) + c(48,48,8,"#fff") + linea("M48 82 q20 4 34-6",7) + linea("M48 82 q20 4 34-6",3,a),
  cano: ([a]) => r(20,70,34,14,a,3) + grueso("M36 72 V42 Q36 26 54 26 H62 Q74 26 74 40 V50",a,12) + r(64,48,20,10,a,2) +
    r(30,42,12,8,a,1) + grueso("M36 42 L14 30",a,6) + p("M74 68 q7 10 0 13 q-7-3 0-13z","#4AA3E0"),
  tanque: ([a]) => r(16,28,64,58,a,9) + p("M18 32 q30-22 60 0z",a) + r(38,9,20,9,a,3) +
    linea("M18 46 h60 M18 62 h60 M18 76 h60",2) ,
  cable: ([a]) => [34,27,20].map(rad => `<circle cx="46" cy="50" r="${rad}" fill="none" stroke="${L}" stroke-width="9"/><circle cx="46" cy="50" r="${rad}" fill="none" stroke="${a}" stroke-width="5"/>`).join("") +
    grueso("M68 74 q10 10 20 6",a,5) + r(36,10,20,18,"#fff",3) + linea("M41 19 h10",3,a),
  interruptor: ([a]) => r(20,12,56,72,a,7) + r(34,28,28,40,"#fff",4) + r(34,28,28,20,"#DDE3E0",3) + c(48,19,2,L) + c(48,77,2,L),
  toma: ([a]) => r(20,12,56,72,a,7) + [30,62].map(y => c(48,y,13,"#fff") + linea(`M43 ${y-5} v8 M53 ${y-5} v8`,3) + c(48,y+7,2,L)).join(""),
  foco: ([a]) => p("M48 8 c-18 0-29 13-29 27 c0 12 10 17 13 27 h32 c3-10 13-15 13-27 c0-14-11-27-29-27z",a) +
    r(34,62,28,18,"#AAB3B8",3) + p("M40 80 h16 l-4 9 h-8z","#3A4348") + linea("M34 68 h28 M34 74 h28",2) + linea("M39 62 l3-22 6 9 6-9 3 22",2),
  breaker: ([a,b]) => r(20,14,28,68,a,3) + r(48,14,28,68,a,3) + r(24,36,48,18,b,4) + [34,62].map(x => c(x,23,4,"#AAB3B8") + c(x,73,4,"#AAB3B8")).join(""),
  galon: ([a,b]) => linea("M26 26 Q48 -4 70 26",3) + r(22,24,52,62,"#C3CCD2",5) + r(22,36,52,40,a,0) + r(22,48,52,16,b,0) +
    `<ellipse cx="48" cy="24" rx="26" ry="6" fill="#E3E8EA"/>`,
  balde: ([a,b]) => linea("M20 30 Q48 -10 76 30",3) + p("M18 28 h60 l-6 58 h-48z",a) + p("M21 46 h54 l-2 22 h-50z",b) + r(14,22,68,10,a,3) + linea("M34 57 h28",4,"#fff"),
  rodillo: ([a,b]) => linea("M76 24 H88 V46 L48 52 V64",9) + linea("M76 24 H88 V46 L48 52 V64",4,"#AAB3B8") + r(8,12,68,24,a,9) +
    linea("M18 17 v14 M30 17 v14 M42 17 v14 M54 17 v14",1.5,"#B8AE86") + r(40,62,16,28,b,6),
  brocha: ([a,b]) => `<g transform="rotate(35 48 48)">` + r(41,4,14,40,a,7) + r(28,42,40,16,"#C3CCD2",2) + p("M30 58 h36 l-3 30 q-15 8-30 0z",b) +
    linea("M39 62 v20 M48 62 v24 M57 62 v20",1.5,"#8A7564") + `</g>`,
  lija: ([a,b]) => `<g transform="rotate(-10 48 48)">` + r(18,16,52,66,b,2) + r(28,12,52,66,a,2) +
    [[38,24],[52,30],[66,22],[44,42],[60,48],[72,40],[36,60],[50,66],[68,62]].map(([x,y]) => c(x,y,1.6,"#D9C3A5",'stroke="none"')).join("") + `</g>`,
  martillo: ([a,b]) => `<g transform="rotate(32 48 48)">` + r(42,26,12,42,"#C98F45",3) + r(39,58,18,32,b,8) +
    p("M26 12 h36 q14 0 24 16 q-16-8-28-4 h-32z",a) + r(20,10,12,18,a,3) + `</g>`,
  alicate: ([a,b]) => grueso("M44 46 Q30 62 26 86",b,10) + grueso("M52 46 Q66 62 70 86",b,10) +
    p("M38 8 q8-4 9 2 v34 h-13 q-4-20 4-36z",a) + p("M58 8 q-8-4-9 2 v34 h13 q4-20-4-36z",a) + c(48,46,9,a) + c(48,46,3,L),
  desarmador: ([a,b]) => [[28,a],[50,"#D9362B"],[72,"#2B6FD0"]].map(([x,col],i) =>
      r(x-3,10+i*6,6,42,"#C3CCD2",1) + r(x-8,46+i*6,16,32,col,6) + linea(`M${x-3} ${54+i*6} v16 M${x+3} ${54+i*6} v16`,1.5)).join(""),
  wincha: ([a,b]) => r(66,62,26,12,a,1) + linea("M72 62 v6 M78 62 v4 M84 62 v6",1.8) + r(90,58,5,20,"#AAB3B8",1) +
    p("M14 36 q0-20 20-20 h20 q18 0 18 18 v40 h-58z",a) + c(42,46,17,b) + c(42,46,7,"#AAB3B8") + r(26,10,26,9,b,3),
  nivel: ([a]) => `<g transform="rotate(-24 48 48)">` + r(3,37,90,22,a,3) + r(38,42,20,12,"#fff",6) + c(48,48,4,"#A8E063") +
    linea("M44 43 v10 M52 43 v10",1.5) + c(16,48,5,"#fff") + c(80,48,5,"#fff") + `</g>`,
  pala: ([a,b]) => `<g transform="rotate(34 48 48)">` + r(44,14,8,48,b,2) + r(34,4,28,12,"#2B3236",5) +
    r(42,54,12,12,a,1) + p("M28 62 h40 v12 q-6 20-20 22 q-14-2-20-22z",a) + linea("M48 66 v20",2) + `</g>`,
  carretilla: ([a]) => linea("M62 58 L92 34 M20 62 L34 80 M58 60 L66 84",8) + linea("M62 58 L92 34 M20 62 L34 80 M58 60 L66 84",3,"#AAB3B8") +
    p("M8 28 h70 l-14 34 h-40z",a) + linea("M10 34 h65") + c(26,76,13,"#2B3236") + c(26,76,4,"#C3CCD2"),
  badilejo: ([a,b]) => p("M6 62 L56 24 L68 60z",a) + linea("M52 46 Q66 32 70 56",7) + linea("M52 46 Q66 32 70 56",3,"#8B949A") +
    `<g transform="rotate(18 76 62)">` + r(64,54,30,15,b,7) + `</g>`,
  calamina: ([a]) => p("M10 24 q7-7 14 0 t14 0 14 0 14 0 14 0 v52 q-7 7-14 0 t-14 0 -14 0 -14 0 -14 0z",a) +
    linea("M24 24 v52 M38 24 v52 M52 24 v52 M66 24 v52",1.8) ,
  rollo: ([a]) => r(20,18,50,62,a,3) + `<ellipse cx="70" cy="49" rx="12" ry="31" fill="#1D56A8"/><ellipse cx="70" cy="49" rx="4" ry="10" fill="#C9A77C"/>` +
    p("M20 80 q-12 0-14 8 h50 v-8z",a) + linea("M30 24 v50",3,"#8BB6F0"),
  silicona: ([a,b]) => `<g transform="rotate(28 48 48)">` + p("M43 22 l3-18 h4 l3 18z","#D9DEE0") + r(34,22,28,64,a,4) + r(34,40,28,28,b,0) +
    r(32,84,32,8,"#AAB3B8",2) + linea("M42 50 h12 M42 57 h12",3,"#fff") + `</g>`,
  botas: ([a,b]) => [[8,0],[44,6]].map(([x,y]) => p(`M${x+8} ${14+y} h22 v40 q0 8 12 10 q9 2 9 11 v5 h-43z`,a) +
      r(x+8,14+y,22,9,b,1) + linea(`M${x+8} ${74+y} h43`,3)).join("")
};

function dibujar(prod, clase="dibujo"){
  if (prod.foto) return `<img class="${clase}" src="${prod.foto}" alt="" loading="lazy">`;
  return `<svg class="${clase}" viewBox="0 0 96 96" aria-hidden="true" focusable="false" stroke="${L}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${DIBUJOS[prod.d](prod.k)}</svg>`;
}
