// Gera as cenas do Reel "Inflação em 1 minuto" (identidade clara do Relator).
// Uso: node build-scenes.mjs .
import fs from "node:fs";
import path from "node:path";
const P = process.argv[2] || ".";
const br = fs.readFileSync(path.join(P, "assets/br-path.txt"), "utf8");

const NAVY = "#14284b", GREEN = "#1f6e46", CREAM = "#faf8f1", INK = "#3c4656", RED = "#c0392b";

const BASE = `
#root { position: absolute; inset: 0; background: ${CREAM}; overflow: hidden; font-family: Inter, sans-serif; color: ${NAVY}; }
.frame { position: absolute; left: 60px; top: 60px; right: 60px; bottom: 60px; border: 3px solid ${NAVY}; }
.hd { position: absolute; left: 150px; top: 250px; display: flex; align-items: center; gap: 22px; }
.lg { width: 104px; height: 104px; border-radius: 50%; border: 3px solid ${NAVY}; object-fit: cover; background: #fff; }
.hd b { display: block; font: 700 44px "Playfair Display", serif; color: ${NAVY}; }
.hd b i { display: inline-block; width: 34px; height: 34px; border-radius: 50%; background: #2f9be8; color: #fff; font: 900 22px Inter, sans-serif; font-style: normal; text-align: center; line-height: 34px; margin-left: 10px; vertical-align: 6px; }
.hd span { font: 400 34px Inter, sans-serif; color: ${INK}; }
.kick { position: absolute; left: 150px; top: 400px; font: 700 34px Inter, sans-serif; letter-spacing: .14em; color: ${GREEN}; }
.ttl { position: absolute; left: 150px; top: 452px; width: 730px; font: 900 70px "Playfair Display", serif; line-height: 1.06; color: ${NAVY}; }
.ul { position: absolute; left: 150px; height: 8px; width: 170px; background: ${GREEN}; transform-origin: left center; }
.ft { position: absolute; left: 150px; top: 1400px; width: 730px; border-top: 3px solid ${GREEN}; padding-top: 14px; font: 400 28px Inter, sans-serif; color: ${INK}; display: flex; justify-content: space-between; }
.ft b { color: ${NAVY}; font-weight: 700; }
.shadow { filter: drop-shadow(0 26px 30px rgba(20,40,75,.22)); }
`;
const head = `<div class="frame"></div><div class="hd"><img class="lg" src="assets/logo.png" alt="" /><div><b>O Relator<i>✓</i></b><span>@orelatorbr</span></div></div>`;
const foot = `<div class="ft"><span>Fonte: IBGE, IPCA out/2026</span><b>@orelatorbr</b></div>`;

function scene(id, dur, css, body, js) {
  return `<template>
  <style>${BASE}${css}</style>
  <div id="root" data-composition-id="${id}" data-width="1080" data-height="1920">
    ${head}
    ${body}
    ${foot}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${js}
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
}

// Nota de R$ 100 em "3D" (SVG com gradiente, perspectiva via GSAP)
const nota = `
<svg viewBox="0 0 600 300" width="600" height="300">
  <defs>
    <linearGradient id="nb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a6fa3"/><stop offset=".55" stop-color="#1b5584"/><stop offset="1" stop-color="#0f3c63"/></linearGradient>
    <radialGradient id="ns" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="0" y="0" width="600" height="300" rx="22" fill="url(#nb)"/>
  <rect x="18" y="18" width="564" height="264" rx="14" fill="none" stroke="#e7f3fb" stroke-width="4" stroke-dasharray="2 8"/>
  <circle cx="440" cy="150" r="92" fill="#e7f3fb" opacity=".25"/>
  <text x="440" y="178" text-anchor="middle" font-family="Playfair Display" font-weight="900" font-size="96" fill="#fff">100</text>
  <text x="48" y="92" font-family="Inter" font-weight="900" font-size="54" fill="#fff">R$ 100</text>
  <rect x="0" y="0" width="600" height="300" rx="22" fill="url(#ns)"/>
</svg>`;

const S = [];

// 1. Gancho 0–3.5 — frame 0 já mostra o gancho completo
S.push(["gancho", 4.3, `
.g-ttl { top: 452px; font-size: 92px; }
.g-note { position: absolute; left: 210px; top: 820px; width: 600px; height: 300px; }
.g-badge { position: absolute; left: 560px; top: 780px; background: ${RED}; color: #fff; font: 900 52px Inter, sans-serif; padding: 14px 26px; border-radius: 16px; }
`, `<div class="kick">INFLAÇÃO EM 1 MINUTO</div>
<h1 class="ttl g-ttl"><span style="color:${GREEN}">R$&nbsp;100</span><br/>compra menos</h1>
<div class="ul" style="top:700px"></div>
<div id="g-note" class="g-note shadow">${nota}</div>
<div id="g-badge" class="g-badge">−4,63%</div>`, `
    tl.fromTo("#g-note", { rotationY: -18, rotationX: 8, scale: 1, transformPerspective: 900 }, { rotationY: 14, rotationX: 4, scale: 0.72, duration: 4.1, ease: "power1.inOut" }, 0);
    tl.fromTo("#g-badge", { opacity: 0, scale: 0.6, rotation: -8 }, { opacity: 1, scale: 1, rotation: -8, duration: 0.35, ease: "back.out(2.5)" }, 2.5);`]);

// 2. O que é 3.5–12.5 (9 s)
S.push(["oque", 8.4, `
.o-pic { position: absolute; left: 170px; top: 740px; width: 280px; height: 480px; }
.o-tag { position: absolute; left: 500px; top: 800px; width: 360px; background: #fff; border: 3px solid ${NAVY}; border-radius: 18px; padding: 22px 28px; font: 700 34px Inter, sans-serif; color: ${INK}; }
.o-tag b { display: block; font: 900 84px Inter, sans-serif; color: ${NAVY}; }
.o-up { color: ${RED} !important; }
.o-coin { position: absolute; left: 560px; top: 1040px; width: 220px; height: 220px; }
.o-stamp { position: absolute; left: 150px; top: 1250px; background: ${NAVY}; color: ${CREAM}; font: 900 72px "Playfair Display", serif; padding: 12px 34px; border-radius: 14px; }
`, `<div class="kick">O QUE É</div>
<h1 class="ttl">O dinheiro ficou <span style="color:${GREEN}">mais fraco</span></h1>
<div class="ul" style="top:640px"></div>
<svg id="o-pic" class="o-pic shadow" viewBox="0 0 300 520">
  <defs><linearGradient id="pk" x1="0" x2="1"><stop offset="0" stop-color="#ff8fb1"/><stop offset=".5" stop-color="#ffb3c8"/><stop offset="1" stop-color="#e9668e"/></linearGradient></defs>
  <rect x="40" y="10" width="220" height="340" rx="110" fill="url(#pk)"/>
  <rect x="40" y="10" width="220" height="120" rx="60" fill="#7a3b1f" opacity=".85"/>
  <ellipse cx="110" cy="120" rx="24" ry="70" fill="#fff" opacity=".35"/>
  <rect x="128" y="340" width="44" height="170" rx="14" fill="#d9b27c"/>
</svg>
<div class="o-tag shadow"><span id="o-t1">Na sua infância</span><b id="o-p1">R$&nbsp;5</b></div>
<svg id="o-coin" class="o-coin shadow" viewBox="0 0 220 220">
  <defs><radialGradient id="cg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe7a1"/><stop offset=".6" stop-color="#e0ac35"/><stop offset="1" stop-color="#a87412"/></radialGradient></defs>
  <circle cx="110" cy="110" r="100" fill="url(#cg)"/><circle cx="110" cy="110" r="78" fill="none" stroke="#fff3c9" stroke-width="5"/>
  <text x="110" y="132" text-anchor="middle" font-family="Inter" font-weight="900" font-size="62" fill="#7a5208">R$</text>
</svg>
<div id="o-stamp" class="o-stamp">Isso é INFLAÇÃO</div>`, `
    tl.fromTo("#o-pic", { opacity: 0, y: 60, rotation: -6 }, { opacity: 1, y: 0, rotation: -6, duration: 0.5, ease: "back.out(1.8)" }, 0.1);
    tl.fromTo(".o-tag", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.4 }, 1.2);
    tl.to("#o-t1", { opacity: 0, duration: 0.15 }, 3.25);
    tl.fromTo("#o-p1", { scale: 1 }, { scale: 1.25, color: "${RED}", transformOrigin: "left center", duration: 0.35, ease: "back.out(3)" }, 3.4);
    tl.fromTo("#o-pic", { scale: 1 }, { scale: 1.03, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 3.8);
    tl.fromTo("#o-coin", { opacity: 0, scale: 1 }, { opacity: 1, scale: 1, duration: 0.3 }, 5.0);
    tl.to("#o-coin", { scale: 0.55, duration: 1.3, ease: "power2.inOut" }, 5.3);
    tl.fromTo("#o-stamp", { opacity: 0, scale: 1.4, rotation: -4 }, { opacity: 1, scale: 1, rotation: -4, duration: 0.35, ease: "back.out(2)" }, 7.0);`]);

// 3. Quem mede 12.5–21.5 (9 s)
S.push(["mede", 10.9, `
.m-cart { position: absolute; left: 180px; top: 860px; width: 560px; height: 470px; }
.m-it { position: absolute; font-size: 84px; line-height: 1; }
.m-lbl { position: absolute; left: 150px; top: 1290px; width: 730px; font: 700 40px Inter, sans-serif; color: ${NAVY}; }
.m-lbl span { opacity: 0; }
.m-map { position: absolute; left: 150px; top: 700px; width: 720px; height: 560px; }
.m-ipca { position: absolute; left: 560px; top: 1180px; background: ${GREEN}; color: #fff; font: 900 80px Inter, sans-serif; padding: 12px 36px; border-radius: 16px; }
`, `<div class="kick">QUEM MEDE</div>
<h1 class="ttl">O IBGE anota o preço de tudo, <span style="color:${GREEN}">todo mês</span></h1>
<div id="m-a" class="clip" data-start="0" data-duration="8.1">
  <svg class="m-cart shadow" viewBox="0 0 520 440" preserveAspectRatio="xMinYMin meet">
    <path d="M20 40 H100 L160 300 H440 L490 110 H125" fill="none" stroke="${NAVY}" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="190" cy="380" r="34" fill="${NAVY}"/><circle cx="410" cy="380" r="34" fill="${NAVY}"/>
  </svg>
  <div id="m-i1" class="m-it" style="left:330px;top:930px">🍚</div>
  <div id="m-i2" class="m-it" style="left:430px;top:930px">💡</div>
  <div id="m-i3" class="m-it" style="left:530px;top:930px">🏠</div>
  <div id="m-i4" class="m-it" style="left:630px;top:930px">⛽</div>
  <div class="m-lbl"><span id="m-l1">Arroz · </span><span id="m-l2">Luz · </span><span id="m-l3">Aluguel · </span><span id="m-l4">Gasolina</span></div>
</div>
<div id="m-b" class="clip" data-start="8.1" data-duration="2.8" data-layout-ignore>
  <svg class="m-map" viewBox="640 250 600 620" preserveAspectRatio="xMinYMid meet">
    <path id="m-br" d="${br}" fill="rgba(31,110,70,.14)" stroke="${GREEN}" stroke-width="5" stroke-linejoin="round"/>
    <g fill="${NAVY}">
      <circle class="m-dot" cx="1150" cy="560" r="11"/><circle class="m-dot" cx="1100" cy="700" r="11"/><circle class="m-dot" cx="1060" cy="770" r="11"/>
      <circle class="m-dot" cx="1000" cy="640" r="11"/><circle class="m-dot" cx="900" cy="450" r="11"/><circle class="m-dot" cx="1120" cy="460" r="11"/>
      <circle class="m-dot" cx="1180" cy="500" r="11"/><circle class="m-dot" cx="990" cy="760" r="11"/><circle class="m-dot" cx="960" cy="820" r="11"/>
      <circle class="m-dot" cx="1040" cy="520" r="11"/>
    </g>
  </svg>
  <div id="m-ipca" class="m-ipca">IPCA</div>
</div>`, `
    tl.fromTo(".m-cart", { opacity: 0, x: -80 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0.2);
    tl.fromTo(".m-cart", { scale: 1 }, { scale: 1.04, duration: 0.35, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 1.3);
    tl.fromTo(".m-cart", { rotation: 0 }, { rotation: -3, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 3.1);
    [5.2, 6.0, 6.5, 7.1].forEach((t, i) => {
      const k = String(i + 1);
      tl.fromTo("#m-i" + k, { opacity: 0, y: -260, rotation: -20 }, { opacity: 1, y: 0, rotation: 0, duration: 0.4, ease: "bounce.out" }, t - 0.15);
      tl.fromTo("#m-l" + k, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t);
    });
    tl.fromTo("#m-br", { strokeDasharray: 6000, strokeDashoffset: 6000 }, { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, 8.1);
    tl.fromTo(".m-dot", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.2, stagger: 0.08, ease: "back.out(3)" }, 8.6);
    tl.fromTo("#m-ipca", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 9.7);
    tl.fromTo("#m-ipca", { scale: 1 }, { scale: 1.08, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 10.2);
    `]);

// 4. O número 21.5–33.5 (12 s)
let paes = "";
for (let i = 0; i < 20; i++) paes += `<div class="n-pao${i === 13 ? " n-x" : ""}" ${i === 13 ? 'id="n-x"' : ""}>🥖</div>`;
S.push(["numero", 13.5, `
.n-big { position: absolute; left: 150px; top: 700px; font: 900 190px Inter, sans-serif; color: ${NAVY}; letter-spacing: -0.03em; }
.n-big small { display: block; font: 700 40px Inter, sans-serif; color: ${INK}; letter-spacing: 0; }
.n-trk { position: absolute; left: 150px; top: 1080px; width: 720px; height: 70px; background: #e8e4d8; border-radius: 14px; overflow: hidden; }
.n-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; background: ${RED}; transform-origin: left center; }
.n-meta { position: absolute; left: 687px; top: 1060px; width: 6px; height: 110px; background: ${GREEN}; }
.n-mlbl { position: absolute; left: 480px; top: 1180px; font: 700 34px Inter, sans-serif; color: ${GREEN}; }
.n-grid { position: absolute; left: 150px; top: 720px; width: 700px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px 0; }
.n-pao { font-size: 92px; text-align: center; line-height: 1.15; border-radius: 20px; }
.n-x { background: rgba(192,57,43,.18); outline: 6px solid ${RED}; }
.n-cap { position: absolute; left: 150px; top: 1290px; font: 700 40px Inter, sans-serif; color: ${NAVY}; }
`, `<div class="kick">O NÚMERO</div>
<h1 class="ttl">Os preços subiram em <span style="color:${GREEN}">12 meses</span></h1>
<div id="n-a" class="clip" data-start="0" data-duration="8.4">
  <div class="n-big"><span id="n-v">0,00%</span><small>IPCA acumulado até outubro/2026</small></div>
  <div class="n-trk"><div id="n-fill" class="n-fill"></div></div>
  <div id="n-meta" class="n-meta"></div>
  <div id="n-mlbl" class="n-mlbl">Teto da meta: <b>4,5%</b></div>
</div>
<div id="n-b" class="clip" data-start="8.4" data-duration="5.1">
  <div class="n-grid">${paes}</div>
  <div id="n-cap" class="n-cap">Quase <b style="color:${RED}">1 a cada 20</b> pães mais caro</div>
</div>`, `
    const n = { v: 0 }; const el = document.getElementById("n-v");
    tl.fromTo(n, { v: 0 }, { v: 4.63, duration: 1.0, ease: "power2.out", onUpdate: () => { el.textContent = n.v.toFixed(2).replace(".", ",") + "%"; } }, 1.4);
    tl.fromTo("#n-fill", { scaleX: 0 }, { scaleX: 0.7717, duration: 1.0, ease: "power2.out" }, 1.4);
    tl.fromTo("#n-meta", { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35 }, 4.8);
    tl.fromTo("#n-mlbl", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35 }, 5.0);
    tl.fromTo(".n-big", { scale: 1 }, { scale: 1.05, transformOrigin: "left center", duration: 0.4, yoyo: true, repeat: 1, ease: "sine.inOut", immediateRender: false }, 7.3);
    tl.fromTo(".n-pao", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.2, stagger: 0.05, ease: "back.out(2)" }, 8.5);
    tl.fromTo("#n-x", { outlineColor: "rgba(192,57,43,0)", backgroundColor: "rgba(192,57,43,0)" }, { outlineColor: "${RED}", backgroundColor: "rgba(192,57,43,.18)", duration: 0.3 }, 11.6);
    tl.fromTo("#n-x", { scale: 1 }, { scale: 1.18, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 11.9);
    tl.fromTo("#n-cap", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35 }, 10.9);`]);

// 5. No seu bolso 33.5–48.5 (15 s)
S.push(["bolso", 17.2, `
.b-card { position: absolute; left: 150px; width: 730px; border-radius: 22px; padding: 26px 34px; background: #fff; border: 3px solid ${NAVY}; }
.b-card h2 { font: 700 30px Inter, sans-serif; letter-spacing: .12em; color: ${GREEN}; margin-bottom: 8px; }
.b-c1 { top: 650px; }
.b-c2 { top: 960px; }
.b-row { display: flex; align-items: center; gap: 22px; font: 900 56px Inter, sans-serif; color: ${NAVY}; }
.b-row .ar { color: ${RED}; }
.b-sub { font: 700 32px Inter, sans-serif; color: ${INK}; margin-top: 6px; }
.b-bars { display: flex; gap: 34px; align-items: flex-end; height: 260px; margin-top: 8px; }
.b-col { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.b-col span { font: 700 30px Inter, sans-serif; }
.b-bar { width: 140px; border-radius: 12px 12px 0 0; transform-origin: bottom center; }
.b-ttl { font: 900 40px "Playfair Display", serif; color: ${NAVY}; margin-left: 30px; align-self: center; line-height: 1.1; }
`, `<div class="kick">NO SEU BOLSO</div>
<h1 class="ttl" style="font-size:70px">O que muda para você</h1>
<div id="b-1" class="b-card b-c1 shadow"><h2>SE VOCÊ É CLT</h2>
  <div class="b-row"><span>R$&nbsp;3.000</span><span class="ar">→</span><span id="b-v">R$&nbsp;3.000</span></div>
  <div class="b-sub">para encher o mesmo carrinho</div>
</div>
<div id="b-2" class="b-card b-c2 shadow"><h2>DONO DE NEGÓCIO</h2>
  <div class="b-bars">
    <div class="b-col"><div id="b-cu" class="b-bar" style="height:190px;background:${RED}"></div><span style="color:${RED}">Custos ↑</span></div>
    <div class="b-col"><div id="b-lu" class="b-bar" style="height:190px;background:${GREEN}"></div><span style="color:${GREEN}">Lucro ↓</span></div>
    <div class="b-ttl">Preço parado<br/>= lucro menor</div>
  </div>
</div>`, `
    tl.fromTo("#b-1", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 0.3);
    const m = { v: 3000 }; const bv = document.getElementById("b-v");
    tl.fromTo(m, { v: 3000 }, { v: 3139, duration: 0.9, ease: "power2.out", onUpdate: () => { bv.textContent = "R$\\u00a0" + Math.round(m.v).toLocaleString("pt-BR"); } }, 4.9);
    tl.fromTo("#b-v", { color: "${NAVY}" }, { color: "${RED}", duration: 0.3 }, 5.8);
    tl.fromTo("#b-1", { scale: 1 }, { scale: 1.03, transformOrigin: "left center", duration: 0.35, yoyo: true, repeat: 1, immediateRender: false }, 6.1);
    tl.fromTo(".b-sub", { scale: 1 }, { scale: 1.06, transformOrigin: "left center", duration: 0.3, yoyo: true, repeat: 1, immediateRender: false }, 8.9);
    tl.fromTo("#b-2", { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 10.1);
    tl.fromTo("#b-cu", { scaleY: 0.45 }, { scaleY: 1, duration: 2.0, ease: "power2.out" }, 12.3);
    tl.fromTo("#b-lu", { scaleY: 1 }, { scaleY: 0.42, duration: 0.9, ease: "power2.inOut" }, 15.3);
    tl.fromTo(".b-ttl", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35 }, 15.5);`]);

// 6. Fecho + CTA 48.5–59 (10.5 s)
S.push(["cta", 10.7, `
.c-l1 { position: absolute; left: 150px; top: 640px; width: 700px; font: 700 60px "Playfair Display", serif; color: ${INK}; line-height: 1.1; }
.c-l2 { position: absolute; left: 150px; top: 800px; width: 700px; font: 900 70px "Playfair Display", serif; color: ${NAVY}; line-height: 1.06; }
.c-q { position: absolute; left: 150px; top: 1000px; width: 720px; background: ${NAVY}; color: ${CREAM}; border-radius: 22px; padding: 30px 36px; font: 900 50px Inter, sans-serif; line-height: 1.15; }
.c-q b { color: #7fd6a4; }
.c-f { position: absolute; left: 150px; top: 1260px; display: flex; align-items: center; gap: 18px; font: 900 44px Inter, sans-serif; color: ${GREEN}; }
.c-f img { width: 88px; height: 88px; border-radius: 50%; border: 3px solid ${NAVY}; }
`, `<div class="kick">RESUMO</div>
<div id="c-l1" class="c-l1">Inflação não tira dinheiro da sua conta.</div>
<div id="c-l2" class="c-l2">Tira o que ele <span style="color:${GREEN}">compra</span>.</div>
<div id="c-q" class="c-q shadow">Seu salário subiu <b>mais ou menos</b> que 4,63%? 👇</div>
<div id="c-f" class="c-f"><img src="assets/logo.png" alt="" />Siga @orelatorbr</div>`, `
    tl.fromTo("#c-l1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);
    tl.fromTo("#c-l2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 2.6);
    tl.fromTo("#c-q", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 4.2);
    tl.fromTo("#c-q", { scale: 1 }, { scale: 1.03, duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut", immediateRender: false }, 5.6);
    tl.fromTo("#c-f", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 8.0);`]);

let start = 0;
const hosts = [];
for (const [id, dur, css, body, js] of S) {
  fs.writeFileSync(path.join(P, "compositions", id + ".html"), scene(id, dur, css, body, js));
  hosts.push(`      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${dur}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>`);
  start += dur;
}
// Legenda da narração: blocos de até 3 palavras, palavra falada em verde
const words = JSON.parse(fs.readFileSync(path.join(P, "legenda.json"), "utf8"));
words.forEach((w, i) => { if (i === 0 || /[.?!]$/.test(words[i - 1].palavra)) w.palavra = w.palavra[0].toUpperCase() + w.palavra.slice(1); });
const chunks = []; let cur = [];
for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,?!:]$/.test(w.palavra)) { chunks.push(cur); cur = []; } }
if (cur.length) chunks.push(cur);
const AUDIO_DUR = 63.5;
let cap = "", capJs = "";
chunks.forEach((c, i) => {
  const st = Math.max(0, c[0].inicio - 0.05);
  const en = i + 1 < chunks.length ? Math.max(0, chunks[i + 1][0].inicio - 0.05) : Math.min(start, c[c.length - 1].fim + 0.6);
  cap += `  <div id="cap${i}" class="clip cap" data-start="${st.toFixed(2)}" data-duration="${(en - st).toFixed(2)}">${c.map((w, j) => `<span id="cw${i}_${j}">${w.palavra}</span>`).join(" ")}</div>
`;
  c.forEach((w, j) => { capJs += `    tl.set("#cw${i}_${j}", { color: "${GREEN}" }, ${Math.max(st, w.inicio).toFixed(2)});
`; if (j > 0) capJs += `    tl.set("#cw${i}_${j - 1}", { color: "${NAVY}" }, ${Math.max(st, w.inicio).toFixed(2)});
`; });
});
fs.writeFileSync(path.join(P, "compositions", "legenda.html"), `<template>
  <style>
#root { position: absolute; inset: 0; pointer-events: none; }
.cap { position: absolute; left: 120px; right: 120px; top: 1480px; text-align: center; font: 900 58px Inter, sans-serif; color: ${NAVY}; line-height: 1.15; }
.cap span { background: rgba(250,248,241,.92); padding: 4px 8px; border-radius: 10px; }
  </style>
  <div id="root" data-composition-id="legenda" data-width="1080" data-height="1920">
${cap}  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${capJs}    window.__timelines["legenda"] = tl;
  </script>
</template>
`);
hosts.push(`      <div id="legenda" data-composition-id="legenda" data-composition-src="compositions/legenda.html" data-start="0" data-duration="${start}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920"></div>`);
hosts.push(`      <audio id="narracao" src="assets/narracao.m4a" data-start="0" data-duration="${AUDIO_DUR}" data-track-index="3"></audio>`);

fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${CREAM}; }
      #root { position: relative; width: 100%; height: 100%; background: ${CREAM}; }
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
