import fs from "node:fs";
import path from "node:path";
const P = process.argv[2];
const br = fs.readFileSync(path.join(P, "assets/br-path.txt"), "utf8");

const BASE = `
#root { position: absolute; inset: 0; background: #070908; overflow: hidden; font-family: Inter, sans-serif; color: #e9ecea; }
.tx { position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,.05) 1.5px, transparent 2px), radial-gradient(rgba(46,160,100,.06) 3px, transparent 4px); background-size: 46px 46px, 131px 131px; background-position: 0 0, 23px 61px; }
.hd { position: absolute; left: 140px; top: 300px; display: flex; align-items: center; gap: 18px; }
.lg { width: 76px; height: 76px; border-radius: 50%; border: 3px solid #2ea064; object-fit: cover; }
.hd b { display: block; font: 700 32px "Playfair Display", serif; color: #fff; }
.hd span { font: 400 28px Inter, sans-serif; color: #2ea064; }
.kick { position: absolute; left: 140px; top: 420px; font: 900 28px Inter, sans-serif; letter-spacing: .14em; color: #2ea064; }
.ttl { position: absolute; left: 140px; top: 462px; width: 780px; font: 700 72px "Playfair Display", serif; line-height: 1.08; color: #fff; letter-spacing: -0.01em; }
.ft { position: absolute; left: 140px; top: 1196px; width: 740px; border-top: 3px solid #2ea064; padding-top: 10px; font: 400 28px Inter, sans-serif; color: #b9c2bd; }
.bar { position: absolute; left: 0; bottom: 0; height: 12px; width: 1080px; background: #2ea064; transform-origin: left center; }
`;
const head = `<div class="tx"></div><div class="hd"><img class="lg" src="assets/logo.png" alt="" /><div><b>O Relator</b><span>@orelatorbr</span></div></div>`;

function scene(id, dur, css, body, js, opts = {}) {
  return `<template>
  <style>${BASE}${css}</style>
  <div id="root" data-composition-id="${id}" data-width="1080" data-height="1920">
    ${head}
    ${body}
    <div class="ft">Fonte: IBGE</div>
    ${opts.noBar ? "" : `<div id="${id}-bar" class="bar"></div>`}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${js}
${opts.noBar ? "" : `    tl.fromTo("#${id}-bar", { scaleX: 0 }, { scaleX: 1, duration: ${dur - 0.1}, ease: "none" }, 0);`}
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
}

const S = [];

// 1. Gancho 0–4
S.push(["gancho", 4, `
.g-list { position: absolute; left: 140px; top: 760px; width: 760px; background: #f3efe6; color: #0a2540; border-radius: 18px; padding: 30px 40px; box-shadow: 0 30px 60px rgba(0,0,0,.5); }
.g-row { font: 700 44px Inter, sans-serif; line-height: 1.5; position: relative; }
.g-row.out { color: #5f6461; }
.g-strike { position: absolute; left: -6px; top: 34px; height: 6px; width: 340px; background: #d9534f; transform-origin: left center; }
.g-row.in { color: #1a6b40; }
`, `<div class="kick">INFLAÇÃO</div>
<h1 class="ttl">O governo mudou a lista que mede a inflação</h1>
<div class="g-list" data-layout-allow-overlap>
  <div class="g-row out">Telefone fixo<div id="g-s1" class="g-strike"></div></div>
  <div class="g-row out">Correio<div id="g-s2" class="g-strike" style="width:200px"></div></div>
  <div id="g-in1" class="g-row in">+ Tablet</div>
  <div id="g-in2" class="g-row in">+ Vacina</div>
</div>`, `
    tl.fromTo("#g-s1", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 0.3);
    tl.fromTo("#g-s2", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 0.7);
    tl.fromTo("#g-in1", { opacity: 0.25, x: -20 }, { opacity: 1, x: 0, duration: 0.3 }, 1.3);
    tl.fromTo("#g-in2", { opacity: 0.25, x: -20 }, { opacity: 1, x: 0, duration: 0.3 }, 1.8);
    tl.fromTo(".g-list", { scale: 1, rotation: -2 }, { scale: 1.04, rotation: -2, duration: 3.9, ease: "none" }, 0);`]);

// 2. O que é 4–14 (lista desde 2020 + 77 mil casas)
S.push(["oque", 10, `
.o-cal { position: absolute; left: 140px; top: 640px; font: 900 150px "Playfair Display", serif; color: #fff; line-height: 1; }
.o-cal small { display: block; font: 700 36px Inter, sans-serif; color: #b9c2bd; margin-top: 12px; }
.o-mapw { position: absolute; left: 140px; top: 640px; width: 800px; height: 410px; }
.o-svg { position: absolute; left: 0; top: 0; width: 800px; height: 410px; }
.o-num { position: absolute; left: 140px; top: 1070px; font: 900 96px Inter, sans-serif; color: #2ea064; }
.o-num small { font: 700 40px Inter, sans-serif; color: #fff; margin-left: 12px; }
`, `<div class="kick">O QUE É</div>
<h1 class="ttl">O IBGE anota o preço do que a gente compra</h1>
<div id="o-a" class="o-cal clip" data-start="0" data-duration="4.4">2020<small>última vez que a lista mudou</small></div>
<div id="o-b" class="o-mapw clip" data-start="4.4" data-duration="5.6" data-layout-ignore>
  <svg class="o-svg" viewBox="640 250 600 620" preserveAspectRatio="xMinYMid meet">
    <path id="o-br" d="${br}" fill="rgba(46,160,100,.18)" stroke="#2EA064" stroke-width="4" stroke-linejoin="round" />
    <g id="o-dots"></g>
  </svg>
</div>
<div id="o-c" class="o-num clip" data-start="4.4" data-duration="5.6"><span id="o-n">0</span><small>casas visitadas</small></div>`, `
    (function () {
      const g = document.getElementById("o-dots");
      const pts = [[1150,560],[1100,700],[1060,770],[1000,640],[900,450],[860,560],[1120,460],[1180,500],[990,760],[960,820],[800,420],[1040,520],[930,690],[1080,610]];
      pts.forEach((p, i) => {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); c.setAttribute("r", 9);
        c.setAttribute("fill", "#fff"); c.setAttribute("class", "o-dot");
        g.appendChild(c);
      });
    })();
    tl.fromTo("#o-a", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);
    tl.fromTo("#o-a", { scale: 1 }, { scale: 1.05, transformOrigin: "left center", duration: 3, ease: "sine.inOut", immediateRender: false }, 1.2);
    tl.fromTo("#o-br", { strokeDasharray: 6000, strokeDashoffset: 6000 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, 4.4);
    tl.fromTo(".o-dot", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.25, stagger: 0.18, ease: "back.out(3)" }, 5.6);
    const n = { v: 0 }; const el = document.getElementById("o-n");
    tl.fromTo(n, { v: 0 }, { v: 77231, duration: 2.2, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(n.v).toLocaleString("pt-BR"); } }, 5.0);`]);

// 3. Entrou / saiu 14–26
S.push(["troca", 12, `
.t-grid { position: absolute; left: 140px; top: 710px; width: 780px; display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.t-it { background: #121a16; border: 2px solid #2ea064; border-radius: 16px; padding: 22px 24px; font: 700 40px Inter, sans-serif; color: #fff; }
.t-it i { font-style: normal; color: #2ea064; margin-right: 8px; }
.t-out .t-it { border-color: #d9534f; color: #c9cfcc; }
.t-out .t-it i { color: #d9534f; }
.t-lbl { position: absolute; left: 140px; top: 650px; font: 900 32px Inter, sans-serif; letter-spacing: .1em; }
`, `<div class="kick">O QUE MUDOU</div>
<h1 class="ttl">Entrou o que a gente passou a comprar</h1>
<div id="t-in" class="clip" data-start="0" data-duration="6.6">
  <div class="t-lbl" style="color:#2ea064">ENTROU</div>
  <div class="t-grid">
    <div class="t-it t-a"><i>+</i>Tablet</div>
    <div class="t-it t-a"><i>+</i>Capinha</div>
    <div class="t-it t-a"><i>+</i>Vacina</div>
    <div class="t-it t-a"><i>+</i>Energético</div>
    <div class="t-it t-a"><i>+</i>Moto usada</div>
    <div class="t-it t-a"><i>+</i>Isotônico</div>
  </div>
</div>
<div id="t-out" class="t-out clip" data-start="6.6" data-duration="5.4">
  <div class="t-lbl" style="color:#d9534f">SAIU</div>
  <div class="t-grid">
    <div class="t-it t-b"><i>−</i>Correio</div>
    <div class="t-it t-b"><i>−</i>Telefone fixo</div>
    <div class="t-it t-b"><i>−</i>Linha e botão</div>
  </div>
</div>`, `
    tl.fromTo(".t-a", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, stagger: 0.7, ease: "back.out(2)" }, 0.4);
    tl.fromTo(".t-b", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.3, stagger: 1.0 }, 7.0);`]);

// 4. O que pesa 26–36
S.push(["pesa", 10, `
.p-row { position: absolute; left: 140px; width: 780px; }
.p-row b { display: block; font: 700 38px Inter, sans-serif; color: #fff; margin-bottom: 10px; }
.p-trk { height: 54px; background: #141b17; border-radius: 10px; position: relative; overflow: hidden; }
.p-fill { position: absolute; left: 0; top: 0; bottom: 0; background: #2ea064; border-radius: 10px; transform-origin: left center; }
.p-val { position: absolute; right: 0; top: 0; font: 900 44px Inter, sans-serif; color: #2ea064; }
.p-tag { position: absolute; left: 140px; top: 1080px; background: #2ea064; color: #04140b; font: 900 38px Inter, sans-serif; padding: 14px 24px; border-radius: 12px; }
`, `<div class="kick">O QUE MAIS PESA</div>
<h1 class="ttl" style="font-size:60px">Transporte, comida e casa</h1>
<div class="p-row" style="top:640px"><b>Transporte</b><span id="p-v1" class="p-val">22,20%</span><div class="p-trk"><div id="p-f1" class="p-fill" style="width:100%"></div></div></div>
<div class="p-row" style="top:780px"><b>Comida e bebida</b><span id="p-v2" class="p-val">21,55%</span><div class="p-trk"><div id="p-f2" class="p-fill" style="width:97%"></div></div></div>
<div class="p-row" style="top:920px"><b>Casa</b><span id="p-v3" class="p-val">15,03%</span><div class="p-trk"><div id="p-f3" class="p-fill" style="width:68%"></div></div></div>
<div id="p-tag" class="p-tag">E o plano de saúde está no topo</div>`, `
    ["1","2","3"].forEach((k, i) => {
      tl.fromTo("#p-f" + k, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "power3.out" }, 0.4 + i * 1.6);
      tl.fromTo("#p-v" + k, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.8 + i * 1.6);
    });
    tl.fromTo("#p-tag", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" }, 5.6);
    tl.fromTo("#p-tag", { scale: 1 }, { scale: 1.04, duration: 0.6, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 6.4);`]);

// 5. No seu bolso 36–46
S.push(["bolso", 10, `
.b-card { position: absolute; left: 140px; width: 760px; border-radius: 22px; padding: 28px 34px; }
.b-c1 { top: 600px; background: #121a16; border-left: 12px solid #2ea064; }
.b-c2 { top: 880px; background: #f3efe6; color: #0a2540; border-left: 12px solid #2ea064; }
.b-card h2 { font: 900 30px Inter, sans-serif; letter-spacing: .12em; color: #2ea064; margin-bottom: 10px; }
.b-c2 h2 { color: #1f7a4a; }
.b-card p { font: 700 38px Inter, sans-serif; line-height: 1.25; }
`, `<div class="kick">NO SEU BOLSO</div>
<h1 class="ttl" style="font-size:66px">Por que isso importa</h1>
<div id="b-1" class="b-card b-c1"><h2>SE VOCÊ É CLT</h2><p>A correção de salários e aposentadorias fica mais perto do que você gasta de verdade.</p></div>
<div id="b-2" class="b-card b-c2"><h2>DONO DE NEGÓCIO</h2><p>Aluguel e contratos que sobem por esse número seguem a lista nova.</p></div>`, `
    tl.fromTo("#b-1", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 0.3);
    tl.fromTo("#b-2", { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 4.8);
    tl.fromTo("#b-1", { scale: 1 }, { scale: 1.02, transformOrigin: "left center", duration: 3.5, ease: "sine.inOut", immediateRender: false }, 1.0);`]);

// 6. CTA 46–52
S.push(["cta", 6, `
.c-cal { position: absolute; left: 140px; top: 600px; background: #2ea064; color: #04140b; font: 900 54px Inter, sans-serif; padding: 18px 30px; border-radius: 14px; }
.c-q { position: absolute; left: 140px; top: 760px; width: 780px; font: 700 76px "Playfair Display", serif; line-height: 1.08; color: #fff; }
.c-f { position: absolute; left: 140px; top: 1060px; display: flex; align-items: center; gap: 18px; font: 900 44px Inter, sans-serif; color: #2ea064; }
.c-f img { width: 84px; height: 84px; border-radius: 50%; border: 3px solid #2ea064; }
`, `<div class="kick">VALE A PARTIR DE</div>
<div id="c-cal" class="c-cal">JANEIRO DE 2027</div>
<h2 id="c-q" class="c-q">E na sua casa, o que mais pesa no fim do mês?</h2>
<div id="c-f" class="c-f"><img src="assets/logo.png" alt="" />Siga @orelatorbr</div>`, `
    tl.fromTo("#c-cal", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 0.1);
    tl.fromTo("#c-q", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45 }, 1.2);
    tl.fromTo("#c-f", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 3.0);`, { noBar: true }]);

let start = 0;
const hosts = [];
for (const [id, dur, css, body, js, opts] of S) {
  fs.writeFileSync(path.join(P, "compositions", id + ".html"), scene(id, dur, css, body, js, opts));
  hosts.push(`      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${dur}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>`);
  start += dur;
}
fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #070908; }
      #root { position: relative; width: 100%; height: 100%; background: #070908; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${start}" data-width="1080" data-height="1920">
${hosts.join("\n")}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
console.log("total", start);
