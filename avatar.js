/* Realistic examiner portraits with lip-sync.
   AV.mount(el, ex)  draws the examiner into an SVG <g>;  AV.thumb(ex) returns a small portrait SVG;
   AV.plan(text, rate) / AV.start() / AV.boundary(charIndex) / AV.position(ms) / AV.stop() drive the lips;
   AV.pickVoice(voices, gender) and AV.pitchFor(voice, gender) match device voices to the examiner. */
(() => {
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const shade = (h, a) => '#' + hx(h).map(v => Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a)).map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');

const LOOKS = {
  alex:   {g: 'f', skin: '#d9a07e', hair: '#2b1d1a', iris: '#5a3a22', lips: '#b5525c', jk: '#d7263d', top: 'blouse', hairStyle: 'bun', glasses: true},
  sam:    {g: 'm', skin: '#a86b4c', hair: '#15110f', iris: '#3b2414', lips: '#7f4a3f', jk: '#1f2a44', top: 'open', hairStyle: 'short', beard: true},
  robin:  {g: 'f', skin: '#f0c4a6', hair: '#a8582a', iris: '#4f7a4a', lips: '#c25a66', jk: '#127a4a', top: 'blouse', hairStyle: 'long'},
  jordan: {g: 'm', skin: '#c99272', hair: '#7c7f86', iris: '#4a5d78', lips: '#9a5a4c', jk: '#5b3fa8', top: 'tie', hairStyle: 'side', glasses: true, stubble: true}
};

function svgPerson(ex, P) {
  const L = LOOKS[ex.k] || LOOKS.alex, f = L.g === 'f', M0 = mouthPaths(V.rest, f), s = L.skin, sD = shade(s, -.22), sDD = shade(s, -.38), sL = shade(s, .14), hD = shade(L.hair, -.35), hL = shade(L.hair, .25), jk = L.jk, jkD = shade(jk, -.3);
  const face = f ? 'M300 140C350 140 370 180 368 226C366 272 343 312 300 322C257 312 234 272 232 226C230 180 250 140 300 140Z'
                 : 'M300 136C354 136 375 178 372 228C370 268 352 302 316 318C308 322 292 322 284 318C248 302 230 268 228 228C225 178 246 136 300 136Z';
  const eye = (x, side) => {
    const shape = `M${x - 15} 229Q${x} ${f ? 217 : 219} ${x + 15} 229Q${x} 238 ${x - 15} 229Z`;
    return `<clipPath id="${P}ec${side}"><path d="${shape}"/></clipPath>
      <ellipse cx="${x}" cy="223" rx="20" ry="11" fill="${sDD}" opacity=".3" filter="url(#${P}sf3)"/>
      <path d="${shape}" fill="#f6f2ee"/>
      <g clip-path="url(#${P}ec${side})"><g class="${P}iris"><circle cx="${x}" cy="229" r="6.6" fill="url(#${P}ir)"/><circle cx="${x}" cy="229" r="2.9" fill="#120c0a"/><circle cx="${x + 2}" cy="226.6" r="1.6" fill="#fff" opacity=".9"/></g>
        <rect class="${P}lid" x="${x - 17}" y="214" width="34" height="26" fill="${sL}" transform="scale(1 0)" style="transform-origin:${x}px 216px"/></g>
      <path d="M${x - 15.5} 229Q${x} ${f ? 216 : 218.5} ${x + 15.5} 229" fill="none" stroke="#2a1a14" stroke-width="${f ? 2.6 : 1.9}" stroke-linecap="round"/>
      ${f ? `<path d="M${x + (side === 'L' ? -15 : 15)} 229l${side === 'L' ? -4 : 4} -3" stroke="#2a1a14" stroke-width="2" stroke-linecap="round"/>` : ''}
      <path d="M${x - 12} 233Q${x} 238 ${x + 12} 233" fill="none" stroke="${sDD}" stroke-width="1" opacity=".45"/>`; };
  const brow = (x, d) => f ? `<path d="M${x - 16 * d} 213Q${x - 2 * d} 202 ${x + 15 * d} 208L${x + 15 * d} 210Q${x - 2 * d} 205.5 ${x - 16 * d} 215Z" fill="${hD}"/>`
                            : `<path d="M${x - 17 * d} 213Q${x - 2 * d} 204 ${x + 16 * d} 209L${x + 16 * d} 213.5Q${x - 2 * d} 209 ${x - 17 * d} 217.5Z" fill="${L.hairStyle === 'side' ? shade(L.hair, -.45) : hD}"/>`;
  const backHair = {long: `<path d="M300 118C212 118 204 214 208 296C210 346 196 378 212 398L388 398C404 378 390 346 392 296C396 214 388 118 300 118Z" fill="url(#${P}hr)"/>`,
                    bun: `<circle cx="300" cy="136" r="30" fill="url(#${P}hr)"/>`, short: '', side: ''}[L.hairStyle];
  const strands = c => `<g stroke="${c}" stroke-width="1.1" fill="none" opacity=".35"><path d="M250 170C270 150 300 142 330 150"/><path d="M244 186C262 162 296 150 340 160"/><path d="M260 156C284 142 318 140 350 156"/></g>`;
  const frontHair = {
    long: `<path d="M231 232C224 164 262 126 306 127C354 129 380 170 370 238C362 202 350 182 330 172C300 192 262 188 246 176C238 196 234 214 231 232Z" fill="url(#${P}hr)"/><path d="M246 176C262 188 300 192 330 172" stroke="${hL}" stroke-width="2" fill="none" opacity=".5"/><path d="M232 232C228 280 230 320 222 360M368 236C372 282 370 322 378 362" stroke="${hD}" stroke-width="3" fill="none" opacity=".5"/>`,
    bun: `<path d="M230 222C226 162 260 128 300 128C346 128 376 162 371 224C360 188 340 172 318 168C298 176 270 172 250 190C240 200 234 210 230 222Z" fill="url(#${P}hr)"/><path d="M262 150C280 140 320 138 344 152" stroke="${hL}" stroke-width="2" fill="none" opacity=".45"/>`,
    short: `<path d="M227 218C224 160 258 130 300 130C346 130 378 160 374 218C368 190 354 170 330 164C310 160 282 160 262 166C244 174 232 194 227 218Z" fill="url(#${P}hr)"/>`,
    side: `<path d="M227 214C220 156 258 126 303 126C352 127 380 160 373 214C368 186 352 164 326 158C302 154 268 156 252 166C238 176 230 194 227 214Z" fill="url(#${P}hr)"/><path d="M262 160C286 148 320 146 350 160M268 152C292 140 330 140 356 156" stroke="${hL}" stroke-width="1.6" fill="none" opacity=".55"/>`}[L.hairStyle];
  const beard = L.beard ? `<path fill-rule="evenodd" d="M230 236C232 290 260 324 300 328C340 324 368 290 370 236C362 262 352 282 340 290C330 302 318 308 300 309C282 308 270 302 260 290C248 282 238 262 230 236ZM300 281C320 281 333 289 333 298C333 311 320 317 300 317C280 317 267 311 267 298C267 289 280 281 300 281Z" fill="${L.hair}" opacity=".78" filter="url(#${P}sf)"/><path d="M274 285C285 279 296 280 300 282C304 280 315 279 326 285C316 286 307 286.5 300 288C293 286.5 284 286 274 285Z" fill="${L.hair}" opacity=".9" filter="url(#${P}sf)"/>` : '';
  const stubble = L.stubble ? `<path d="M236 250C240 292 266 318 300 322C334 318 360 292 364 250C356 284 332 310 300 312C268 310 244 284 236 250Z" fill="${sDD}" opacity=".22" filter="url(#${P}sf3)"/>` : '';
  const glasses = L.glasses ? `<g fill="rgba(200,220,255,.12)" stroke="#1d1d22" stroke-width="2.6"><rect x="249" y="214" width="42" height="30" rx="11"/><rect x="309" y="214" width="42" height="30" rx="11"/><path d="M291 226Q300 221 309 226M249 224L232 220M351 224L368 220" fill="none"/></g>` : '';
  const hairTop = L.hairStyle === 'long' || L.hairStyle === 'bun' ? `<path d="M236 200C236 150 266 122 302 122C342 122 368 152 366 202" fill="none" stroke="${hD}" stroke-width="8" opacity=".35" filter="url(#${P}sf3)"/>` : '';
  const top = {blouse: `<path d="M262 340L300 382L338 340Z" fill="${sL}"/><path d="M262 340C270 360 284 378 300 384C316 378 330 360 338 340" fill="none" stroke="#f3eee8" stroke-width="6"/>`,
               open: `<path d="M268 336L300 386L332 336Z" fill="${shade(s, -.05)}"/><path d="M262 334L286 372L300 352ZM338 334L314 372L300 352Z" fill="#f2f2f4"/>`,
               tie: `<path d="M266 336L300 392L334 336Z" fill="#f4f4f6"/><path d="M262 334L286 366L300 348ZM338 334L314 366L300 348Z" fill="#fff"/><path d="M294 350L306 350L310 360L300 420L290 360Z" fill="#2c2f3a"/><path d="M293 348L307 348L304 357L296 357Z" fill="#3d4150"/>`}[L.top];
  return `<defs>
    <radialGradient id="${P}fc" cx=".42" cy=".36" r=".78"><stop offset="0" stop-color="${sL}"/><stop offset=".55" stop-color="${s}"/><stop offset="1" stop-color="${sD}"/></radialGradient>
    <linearGradient id="${P}nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sDD}"/><stop offset=".45" stop-color="${sD}"/><stop offset="1" stop-color="${s}"/></linearGradient>
    <linearGradient id="${P}hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hL}"/><stop offset=".5" stop-color="${L.hair}"/><stop offset="1" stop-color="${hD}"/></linearGradient>
    <radialGradient id="${P}ir" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="${shade(L.iris, .35)}"/><stop offset=".7" stop-color="${L.iris}"/><stop offset="1" stop-color="${shade(L.iris, -.5)}"/></radialGradient>
    <linearGradient id="${P}jk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(jk, .12)}"/><stop offset="1" stop-color="${jkD}"/></linearGradient>
    <linearGradient id="${P}lp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(L.lips, -.12)}"/><stop offset="1" stop-color="${L.lips}"/></linearGradient>
    <filter id="${P}sf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter><filter id="${P}sf3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5"/></filter>
    <clipPath id="${P}mc"><path class="${P}cav" d="${M0.cav}"/></clipPath>
  </defs>
  <g class="${P}body">
    ${backHair}
    <path d="M166 480C170 400 204 352 256 338L344 338C396 352 430 400 434 480Z" fill="url(#${P}jk)"/>
    ${top}
    <path d="M256 338L292 410L276 350ZM344 338L308 410L324 350Z" fill="${jkD}" opacity=".8"/>
    <path d="M279 286L279 336Q300 350 321 336L321 286Z" fill="url(#${P}nk)"/><ellipse cx="300" cy="300" rx="26" ry="10" fill="${sDD}" opacity=".35" filter="url(#${P}sf3)"/>
  </g>
  <g class="${P}head">
    <ellipse cx="${f ? 232 : 228}" cy="238" rx="10" ry="20" fill="${sD}"/><ellipse cx="${f ? 368 : 372}" cy="238" rx="10" ry="20" fill="${sD}"/>
    ${f ? `<circle cx="232" cy="258" r="3" fill="#e8d27a"/><circle cx="368" cy="258" r="3" fill="#e8d27a"/>` : ''}
    <path d="${face}" fill="url(#${P}fc)"/>
    <path d="M300 322C262 312 240 282 234 250C246 286 270 306 300 310C330 306 354 286 366 250C360 282 338 312 300 322Z" fill="${sDD}" opacity=".25" filter="url(#${P}sf3)"/><ellipse cx="243" cy="210" rx="10" ry="26" fill="${sDD}" opacity=".18" filter="url(#${P}sf3)"/><ellipse cx="357" cy="210" rx="10" ry="26" fill="${sDD}" opacity=".18" filter="url(#${P}sf3)"/><ellipse cx="280" cy="196" rx="26" ry="10" fill="${sL}" opacity=".35" filter="url(#${P}sf3)"/><ellipse cx="266" cy="256" rx="14" ry="7" fill="${sL}" opacity=".35" filter="url(#${P}sf3)"/><ellipse cx="334" cy="256" rx="14" ry="7" fill="${sL}" opacity=".3" filter="url(#${P}sf3)"/>
    ${f ? `<ellipse cx="262" cy="268" rx="17" ry="10" fill="#e07a7a" opacity=".16"/><ellipse cx="338" cy="268" rx="17" ry="10" fill="#e07a7a" opacity=".16"/>` : ''}
    ${stubble}
    ${eye(270, 'L')}${eye(330, 'R')}
    <g class="${P}brows">${brow(270, 1)}${brow(330, -1)}</g>
    <path d="M293 234C291 250 288 260 287 266" stroke="${sDD}" stroke-width="3.5" fill="none" opacity=".28" filter="url(#${P}sf)"/><path d="M307 236C308 250 310 258 311 264" stroke="${sL}" stroke-width="3" fill="none" opacity=".25" filter="url(#${P}sf)"/>
    <path d="M287 267Q292 274 300 274Q308 274 313 267" stroke="${sDD}" stroke-width="1.8" fill="none" opacity=".55"/>
    <ellipse cx="293" cy="270" rx="3.2" ry="1.8" fill="${sDD}" opacity=".6"/><ellipse cx="307" cy="270" rx="3.2" ry="1.8" fill="${sDD}" opacity=".6"/>
    <ellipse cx="301" cy="262" rx="5" ry="6" fill="${sL}" opacity=".55" filter="url(#${P}sf)"/>
    <path d="M296 276L295 284M304 276L305 284" stroke="${sD}" stroke-width="1" opacity=".4"/>
    ${beard}
    <ellipse class="${P}chin" cx="300" cy="312" rx="15" ry="4.5" fill="${sDD}" opacity=".25" filter="url(#${P}sf)"/>
    <path class="${P}cav" d="${M0.cav}" fill="#3a0e12"/>
    <g clip-path="url(#${P}mc)"><rect class="${P}tu" x="276" y="280" width="48" height="8" rx="2" fill="#f2efe8"/><rect class="${P}tl" x="279" y="300" width="42" height="7" rx="2" fill="#e8e4dc"/><ellipse class="${P}tg" cx="300" cy="300" rx="12" ry="6" fill="#b0505a"/></g>
    <path class="${P}lu" d="${M0.lu}" fill="url(#${P}lp)"/><path class="${P}ll" d="${M0.ll}" fill="${L.lips}"/>
    <rect class="${P}fvt" x="288" y="289.5" width="24" height="4" rx="1.5" fill="#f2efe8" opacity="0"/>
    <path class="${P}hl" d="${M0.hl}" fill="#fff" opacity=".18"/>
    ${glasses}
    ${hairTop}${frontHair}${strands(hL)}
  </g>`;
}

/* ---------- mouth geometry ---------- */
function mouthPaths(m, fem) {
  const cx = 300, cy = 292, hw = 23 * (1 + .18 * m.w - .38 * m.r) * (fem ? .95 : 1.05), o = m.o * (1 - m.p);
  const yu = cy - o * 5 - m.fv * 0, yl = m.fv > .5 ? cy + 1 : cy + 1 + o * 14, Lx = cx - hw, Rx = cx + hw, up = o * 2;
  const uth = (fem ? 8 : 6) * (1 - .2 * m.p), lth = (fem ? 9.5 : 8) * (1 - .25 * m.p) * (1 - .3 * m.fv);
  const rnd = m.r * o * 3;
  const cav = `M${Lx + 1} ${cy}Q${cx} ${2 * yu - cy - rnd} ${Rx - 1} ${cy}Q${cx} ${2 * yl - cy + rnd} ${Lx + 1} ${cy}Z`;
  const lu = `M${Lx - 1} ${cy}C${Lx + hw * .35} ${cy - uth + 1 - up} ${cx - 9} ${cy - uth - 1 - up} ${cx - 4} ${cy - uth + .5 - up}Q${cx} ${cy - uth + 2.5 - up} ${cx + 4} ${cy - uth + .5 - up}C${cx + 9} ${cy - uth - 1 - up} ${Rx - hw * .35} ${cy - uth + 1 - up} ${Rx + 1} ${cy}Q${cx} ${2 * yu - cy - rnd + 1} ${Lx - 1} ${cy}Z`;
  const ll = `M${Lx - 1} ${cy}Q${cx} ${2 * yl - cy + rnd - 1} ${Rx + 1} ${cy}C${Rx - hw * .2} ${yl + lth * .9} ${cx + hw * .5} ${yl + lth} ${cx} ${yl + lth}C${cx - hw * .5} ${yl + lth} ${Lx + hw * .2} ${yl + lth * .9} ${Lx - 1} ${cy}Z`;
  const hl = `M${cx - hw * .35} ${yl + lth * .45}Q${cx} ${yl + lth * .75} ${cx + hw * .35} ${yl + lth * .45}Q${cx} ${yl + lth * .6} ${cx - hw * .35} ${yl + lth * .45}Z`;
  return {cav, lu, ll, hl, yu, yl, hw, lth};
}

/* visemes: o = open, w = wide, r = round, p = press, fv = lip under teeth, tg = tongue up, th = teeth show */
const V = {
  rest: {o: 0, w: 0, r: 0, p: 0, fv: 0, tg: 0, th: 0}, A: {o: .9, w: .25, r: 0, p: 0, fv: 0, tg: 0, th: .5}, E: {o: .5, w: .75, r: 0, p: 0, fv: 0, tg: .2, th: .8},
  I: {o: .35, w: .85, r: 0, p: 0, fv: 0, tg: .3, th: .9}, O: {o: .75, w: -.3, r: .75, p: 0, fv: 0, tg: 0, th: .2}, U: {o: .3, w: -.4, r: 1, p: 0, fv: 0, tg: 0, th: 0},
  M: {o: 0, w: 0, r: 0, p: 1, fv: 0, tg: 0, th: 0}, F: {o: .1, w: .1, r: 0, p: 0, fv: 1, tg: 0, th: 1}, L: {o: .45, w: .2, r: 0, p: 0, fv: 0, tg: 1, th: .6},
  TH: {o: .3, w: .3, r: 0, p: 0, fv: 0, tg: .9, th: 1}, S: {o: .18, w: .55, r: 0, p: 0, fv: 0, tg: .1, th: 1}, SH: {o: .28, w: -.1, r: .55, p: 0, fv: 0, tg: .1, th: 1},
  R: {o: .28, w: -.15, r: .45, p: 0, fv: 0, tg: .3, th: .3}, K: {o: .35, w: .2, r: 0, p: 0, fv: 0, tg: .5, th: .5}
};
const L1 = {a: 'A', e: 'E', i: 'I', o: 'O', u: 'U', y: 'I', w: 'U', q: 'U', m: 'M', b: 'M', p: 'M', f: 'F', v: 'F', l: 'L', t: 'L', d: 'L', n: 'L', s: 'S', z: 'S', c: 'S', x: 'S', j: 'SH', g: 'K', k: 'K', h: 'A', r: 'R'};
const DI = {th: 'TH', sh: 'SH', ch: 'SH', oo: 'U', ee: 'I', ou: 'O', ow: 'O', ph: 'F', wh: 'U'};

function plan(text) {
  const seq = []; const t = String(text).toLowerCase(); let i = 0;
  while (i < t.length) {
    const two = t.slice(i, i + 2), c = t[i];
    if (DI[two]) { seq.push({v: DI[two], w: 1.25, ci: i}); i += 2; continue; }
    if (L1[c]) { const vowel = 'aeiouy'.includes(c); seq.push({v: L1[c], w: vowel ? 1.2 : (c === 'h' ? .5 : .85), ci: i}); }
    else if (/[,;:]/.test(c)) seq.push({v: 'rest', w: 3, ci: i});
    else if (/[.?!]/.test(c)) seq.push({v: 'rest', w: 5, ci: i});
    else if (/\s/.test(c)) seq.push({v: 'rest', w: .45, ci: i});
    else if (/[0-9]/.test(c)) seq.push({v: 'E', w: 3, ci: i});
    i++;
  }
  let acc = 0; for (const s of seq) { s.at = acc; acc += s.w; }
  return {seq, total: acc};
}


/* ---------- photo examiners: the real photo is warped every frame ---------- */
const PHOTOS = {"jordan": {"m": {"x": 192, "y": 316, "hw": 50, "lip": 13, "chin": 388, "tilt": -0.04}, "eyes": [{"x": 130, "y": 212, "w": 44, "h": 16}, {"x": 236, "y": 211, "w": 44, "h": 16}], "src": "examiners/jordan.webp", "face": "examiners/jordan-face.webp"}, "alex": {"m": {"x": 196, "y": 276, "hw": 42, "lip": 10, "chin": 330, "tilt": 0}, "eyes": [{"x": 157, "y": 170, "w": 38, "h": 13}, {"x": 243, "y": 172, "w": 38, "h": 13}], "src": "examiners/alex.webp", "face": "examiners/alex-face.webp"}, "robin": {"m": {"x": 226, "y": 275, "hw": 26, "lip": 10, "chin": 318, "tilt": -0.03}, "eyes": [{"x": 191, "y": 200, "w": 30, "h": 11}, {"x": 259, "y": 197, "w": 30, "h": 11}], "src": "examiners/robin.webp", "face": "examiners/robin-face.webp"}, "sam": {"m": {"x": 246, "y": 256, "hw": 30, "lip": 9, "chin": 292, "tilt": -0.15}, "eyes": [{"x": 196, "y": 211, "w": 34, "h": 13}, {"x": 271, "y": 188, "w": 34, "h": 13}], "src": "examiners/sam.webp", "face": "examiners/sam-face.webp"}};
const ph = {ok: false, k: null, stage: null, cv: null, ctx: null, img: null, base: null, work: null, wctx: null, plate: null, W: 480, H: 600};
function samp(B, W, H, x, y, out, o) {
  if (x < 0) x = 0; if (y < 0) y = 0; if (x > W - 1.001) x = W - 1.001; if (y > H - 1.001) y = H - 1.001;
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = (y0 * W + x0) * 4, j = i + W * 4;
  for (let c = 0; c < 3; c++) out[o + c] = (B[i + c] * (1 - fx) + B[i + 4 + c] * fx) * (1 - fy) + (B[j + c] * (1 - fx) + B[j + 4 + c] * fx) * fy;
  out[o + 3] = 255;
}
function warpMouth(m, t) {
  const Lm = PHOTOS[ph.k].m, B = ph.base, W = ph.W, H = ph.H, hw = Lm.hw, c = Math.cos(Lm.tilt), s = Math.sin(Lm.tilt);
  const open = m.o * (1 - m.p), D = open * hw * .4 + m.fv * 1.2, ow = hw * .8, sx = 1 + .12 * m.w - .26 * m.r, vc = Lm.chin - Lm.y;
  const x0 = Math.max(0, Math.floor(Lm.x - hw * 1.9)), x1 = Math.min(W, Math.ceil(Lm.x + hw * 1.9)), y0 = Math.max(0, Math.floor(Lm.y - hw * .8)), y1 = Math.min(H, Math.ceil(Lm.chin + 46 + D));
  const w = x1 - x0, h = y1 - y0, img = ph.wctx.createImageData(w, h), O = img.data;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const o = ((y - y0) * w + (x - x0)) * 4, dx = x - Lm.x, dy = y - Lm.y, u = dx * c + dy * s, v = -dx * s + dy * c;
    const fxl = Math.exp(-Math.pow(Math.abs(u) / ow, 3)), fxj = Math.exp(-Math.pow(Math.abs(u) / (hw * 1.25), 4)), fx = fxj, band = Math.exp(-Math.pow(v / (hw * .55), 2)) * Math.exp(-Math.pow(u / (hw * 1.6), 4));
    const us = u / (1 + (sx - 1) * band); let vs = v;
    if (v > 0) {
      const fy = v <= vc ? 1 : Math.max(0, 1 - (v - vc) / 44), kk = Math.min(1, v / (Lm.lip * 2.2)), dv = D * (fxl * (1 - kk) + fxj * kk) * fy; vs = v - dv + 1.3 * m.p * fx * Math.exp(-Math.pow(v / Lm.lip, 2));
      if (vs < 0 && dv > .6) {
        const tt = v / dv, edge = Math.min(1, Math.min(v, dv - v) / 2.2), au = Math.abs(u), dep = Math.sin(Math.PI * tt) * (1 - au / ow);
        let r = 92 - 50 * dep, g = 34 - 22 * dep, b = 38 - 24 * dep;
        if (tt < .32 && au < hw * .78 && m.th > .15) { const k = Math.min(1, m.th * 1.4) * (1 - au / (hw * .78)) ** .3; r = r + (232 - r) * k; g = g + (226 - g) * k; b = b + (214 - b) * k; }
        else if (tt > .8 && au < hw * .6 && m.th > .5) { const k = .7 * (1 - au / (hw * .6)); r = r + (214 - r) * k; g = g + (204 - g) * k; b = b + (192 - b) * k; }
        else if (tt > .55 && au < hw * .55) { const k = .7 * (1 - au / (hw * .55)) * Math.min(1, (tt - .55) * 4); r = r + (160 - r) * k; g = g + (66 - g) * k; b = b + (72 - b) * k; }
        samp(B, W, H, Lm.x + u * c, Lm.y + u * s, O, o); const e = Math.max(0, Math.min(1, edge));
        O[o] = O[o] * (1 - e) + r * e; O[o + 1] = O[o + 1] * (1 - e) + g * e; O[o + 2] = O[o + 2] * (1 - e) + b * e; continue;
      }
    } else vs = v + D * .14 * fx * Math.max(0, 1 + v / (Lm.lip * 2.2));
    samp(B, W, H, Lm.x + us * c - vs * s, Lm.y + us * s + vs * c, O, o);
  }
  ph.wctx.putImageData(img, x0, y0);
}
function warpEye(e, blink, raise) {
  const B = ph.base, W = ph.W, H = ph.H, x0 = Math.max(0, Math.floor(e.x - e.w * .95)), x1 = Math.min(W, Math.ceil(e.x + e.w * .95)), y0 = Math.max(0, Math.floor(e.y - e.h * 3.6)), y1 = Math.min(H, Math.ceil(e.y + e.h * .8));
  const w = x1 - x0, h = y1 - y0, img = ph.wctx.createImageData(w, h), O = img.data, top = e.y - e.h * .55, lid = blink * (e.h * 1.15);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const o = ((y - y0) * w + (x - x0)) * 4, fx = Math.exp(-Math.pow((x - e.x) / (e.w * .62), 6));
    let sy = y; const by = (y - (e.y - e.h * 3.2)) / (e.h * 2.6); if (by > 0 && by < 1) sy = y + raise * Math.sin(Math.PI * by) * Math.exp(-Math.pow((x - e.x) / (e.w * .8), 4));
    const ly = y - top; if (ly >= 0 && ly < lid && fx > .02) { const src = top - 2 - (lid - ly) * .35; samp(B, W, H, x, src, O, o); const a = fx; const t = [O[o], O[o + 1], O[o + 2]]; samp(B, W, H, x, sy, O, o); for (let k = 0; k < 3; k++) O[o + k] = O[o + k] * (1 - a) + t[k] * a; continue; }
    samp(B, W, H, x, sy, O, o);
  }
  ph.wctx.putImageData(img, x0, y0);
}
function drawPhoto(now, m, blink, brow) {
  if (!ph.ok) return; const L = PHOTOS[ph.k];
  warpMouth(m); L.eyes.forEach(e => warpEye(e, blink, brow * e.h * .35));
  const r = ph.stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.max(1, r.width), H = Math.max(1, r.height);
  if (ph.cv.width !== Math.round(W * dpr) || ph.cv.height !== Math.round(H * dpr)) { ph.cv.width = Math.round(W * dpr); ph.cv.height = Math.round(H * dpr); }
  const ctx = ph.ctx, sc = Math.max(W / ph.W, H / ph.H) * 1.07, ey = (L.eyes[0].y + L.eyes[1].y) / 2, fcx = (L.m.x + (L.eyes[0].x + L.eyes[1].x) / 2) / 2, fcy = (ey + L.m.y) / 2;
  let ox = W / 2 - fcx * sc, oy = H * .4 - fcy * sc; ox = Math.min(0, Math.max(W - ph.W * sc, ox)); oy = Math.min(0, Math.max(H - ph.H * sc, oy));
  const px = L.m.x, py = L.m.chin + 70, ang = state.headA, bob = state.headY;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#e9edf3'; ctx.fillRect(0, 0, W, H);
  ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.translate(px, py + bob); ctx.rotate(ang); ctx.scale(1 + state.breath, 1 + state.breath); ctx.translate(-px, -py);
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(ph.work, 0, 0);
}
function mountStage(stage, ex) {
  const L = PHOTOS[ex.k]; if (!L || !stage) { unmountStage(stage); return false; }
  ph.stage = stage; ph.k = ex.k; ph.ok = false;
  if (!ph.cv) { ph.cv = document.createElement('canvas'); ph.cv.className = 'phcv'; ph.cv.setAttribute('aria-hidden', 'true'); ph.ctx = ph.cv.getContext('2d'); ph.plate = document.createElement('div'); ph.plate.className = 'phplate'; }
  if (!ph.cv.isConnected) { stage.insertBefore(ph.cv, stage.firstChild); stage.appendChild(ph.plate); }
  ph.plate.textContent = ex.name;
  const img = new Image(); img.onload = () => { if (ph.k !== ex.k) return; ph.img = img; ph.W = img.naturalWidth; ph.H = img.naturalHeight;
    const b = document.createElement('canvas'); b.width = ph.W; b.height = ph.H; const bc = b.getContext('2d', {willReadFrequently: true}); bc.drawImage(img, 0, 0); ph.base = bc.getImageData(0, 0, ph.W, ph.H).data;
    ph.work = document.createElement('canvas'); ph.work.width = ph.W; ph.work.height = ph.H; ph.wctx = ph.work.getContext('2d'); ph.wctx.drawImage(img, 0, 0);
    ph.ok = true; stage.classList.add('photo'); };
  img.onerror = () => unmountStage(stage); img.src = L.src;
  return true;
}
function unmountStage(stage) { ph.ok = false; if (stage) stage.classList.remove('photo'); }

/* ---------- runtime ---------- */
const state = {cur: {...V.rest}, plan: null, unit: 70, t0: 0, tStart: 0, active: false, hold: false, ms: null, fem: true, P: 'av', root: null, blinkAt: 0, browUp: 0, lastV: 'rest'};
const q = sel => state.root ? state.root.querySelector(sel) : null;
function mount(el, ex) {
  state.root = el; state.P = 'av'; state.fem = (LOOKS[ex.k] || LOOKS.alex).g === 'f';
  el.innerHTML = svgPerson(ex, 'av'); apply(state.cur);
}
function thumb(ex, id) {
  return `<svg viewBox="196 112 208 224" aria-hidden="true">${svgPerson(ex, 't' + (id || ex.k))}</svg>`;
}
function apply(m) {
  if (!state.root) return; const P = state.P, g = mouthPaths(m, state.fem);
  const set = (c, d) => state.root.querySelectorAll('.' + P + c).forEach(e => e.setAttribute('d', d));
  set('cav', g.cav); set('lu', g.lu); set('ll', g.ll); set('hl', g.hl);
  const tu = q('.' + P + 'tu'), tl = q('.' + P + 'tl'), tg = q('.' + P + 'tg'), fvt = q('.' + P + 'fvt'), chin = q('.' + P + 'chin');
  if (tu) { tu.setAttribute('y', g.yu - 1.5 - 2 * (1 - m.th)); tu.setAttribute('x', 300 - g.hw * .78); tu.setAttribute('width', g.hw * 1.56); tu.setAttribute('height', 6); }
  if (tl) { tl.setAttribute('y', g.yl - 2.5 - 2 * m.th); tl.setAttribute('x', 300 - g.hw * .65); tl.setAttribute('width', g.hw * 1.3); }
  if (tg) { tg.setAttribute('cy', g.yl - 1 - m.tg * m.o * 9); tg.setAttribute('rx', g.hw * .55); }
  if (fvt) { fvt.setAttribute('opacity', Math.max(0, (m.fv - .4) / .6)); fvt.setAttribute('x', 300 - g.hw * .55); fvt.setAttribute('width', g.hw * 1.1); }
  if (chin) chin.setAttribute('cy', g.yl + g.lth + 10);
}
const lerp = (a, b, k) => { const o = {}; for (const key in a) o[key] = a[key] + (b[key] - a[key]) * k; return o; };
function target(now) { const tv0 = target0(now); if (state.lvl == null || !state.active) return tv0; const g = Math.min(1, Math.max(0, (state.lvl - .012) * 9)); return {...tv0, o: tv0.o * (.15 + .85 * g)}; }
function target0(now) {
  const p = state.plan; if (!state.active || !p || !p.seq.length) return V.rest;
  let pos = state.ms != null ? (state.ms + Math.min(150, now - state.msAt)) / state.unit : (now - state.t0) / state.unit;
  if (pos >= p.total) { if (state.hold) return V.rest; pos = p.total - 6 + ((pos - p.total) % 6); }
  let lo = 0, hi = p.seq.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (p.seq[mid].at <= pos) lo = mid; else hi = mid - 1; }
  const a = p.seq[lo], b = p.seq[lo + 1], fr = (pos - a.at) / a.w; let tv = V[a.v];
  if (b) tv = lerp(tv, V[b.v], Math.max(0, (fr - .55) / .45) * .6);
  if (a.v !== state.lastV) { if ('AEIO'.includes(a.v) && state.lastV === 'rest' && Math.random() < .25) state.browUp = 1; state.lastV = a.v; }
  return tv;
}
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  state.cur = lerp(state.cur, target(now), 1 - Math.exp(-dt * 22)); apply(state.cur);
  { const sp = state.active ? 1 : 0; state.headA = (Math.sin(now / 1900) * .006 + sp * (Math.sin(now / 430) * .008 + Math.sin(now / 1100) * .006)); state.headY = Math.sin(now / 1400) * 1.2 + sp * Math.sin(now / 260) * 2.2 * state.cur.o; state.breath = Math.sin(now / 1500) * .004; }
  if (ph.ok) { state.browUp *= Math.exp(-dt * 3); if (now > state.blinkAt) { state.blinkAt = now + 2200 + Math.random() * 3800; state.blinkStart = now; } const bt = (now - (state.blinkStart || -1e9)) / 140, lid = bt < 0 || bt > 2 ? 0 : (bt < 1 ? bt : 2 - bt); drawPhoto(now, state.cur, lid, state.browUp); }
  else if (state.root) {
    const P = state.P, head = q('.' + P + 'head'), body = q('.' + P + 'body'), brows = q('.' + P + 'brows');
    const sway = Math.sin(now / 1900) * .8 + (state.active ? Math.sin(now / 420) * .6 : 0), nod = state.active ? Math.sin(now / 260) * .6 * state.cur.o : 0;
    if (head) head.setAttribute('transform', `rotate(${sway.toFixed(2)} 300 330) translate(0 ${(nod + Math.sin(now / 1400) * .6).toFixed(2)})`);
    if (body) body.setAttribute('transform', `translate(0 ${(Math.sin(now / 1400) * .9).toFixed(2)})`);
    state.browUp *= Math.exp(-dt * 3); if (brows) brows.setAttribute('transform', `translate(0 ${(-3.5 * state.browUp).toFixed(2)})`);
    if (now > state.blinkAt) { state.blinkAt = now + 2200 + Math.random() * 3800; state.blinkStart = now; }
    const bt = (now - (state.blinkStart || -1e9)) / 150, lid = bt < 0 || bt > 2 ? 0 : (bt < 1 ? bt : 2 - bt);
    state.root.querySelectorAll('.' + P + 'lid').forEach(e => e.setAttribute('transform', `scale(1 ${lid.toFixed(3)})`));
    const look = state.active ? [Math.sin(now / 900) * .8, 0] : [Math.sin(now / 2500) * 1.6, Math.sin(now / 3100) * .6];
    state.root.querySelectorAll('.' + P + 'iris').forEach(e => e.setAttribute('transform', `translate(${look[0].toFixed(2)} ${look[1].toFixed(2)})`));
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* speech hooks */
const AV = window.AV = {
  mount, LOOKS, PHOTOS, mountStage, unmountStage,
  thumb(ex, id) { const P = PHOTOS[ex.k]; return P ? `<img src="${P.face}" alt="">` : thumb(ex, id); },
  plan(text, rate = 1) { state.plan = plan(text); state.unit = 1000 / (14.5 * (rate || 1)); state.ms = null; state.hold = false; state.active = false; },
  start() { state.t0 = state.tStart = performance.now(); state.ms = null; state.active = true; },
  boundary(ci, name) { const p = state.plan; if (!p || !state.active || (name && name !== 'word')) return; const s = p.seq.find(x => x.ci >= ci); if (!s) return; const now = performance.now(), el = now - state.tStart;
    if (s.at > 3 && el > 300) state.unit = state.unit * .5 + (el / s.at) * .5; state.t0 = now - s.at * state.unit; },
  position(ms) { if (!state.active) state.active = true; state.ms = ms; state.msAt = performance.now(); },
  stop() { state.active = false; state.ms = null; },
  fit(ms) { const p = state.plan; if (p && p.total && ms > 0) { state.unit = ms / p.total; state.hold = true; } },
  level(x) { state.lvl = x; },
  pickVoice(vs, gender) {
    const male = /\b(male|man|david|mark|guy|ryan|thomas|george|daniel|alex|fred|oliver|arthur|aaron|james|brian|eric|christopher|roger|steffan|william|liam|rishi|tom|lee|gordon|reed|rocko|grandpa|ralph|junior|bruce)\b/i,
          female = /\b(female|woman|zira|hazel|susan|sonia|libby|jenny|aria|samantha|karen|moira|tessa|serena|kate|fiona|victoria|allison|ava|joanna|emma|amy|olivia|natasha|clara|michelle|nancy|catherine|martha|veena|isha|shelley|sandy|flo|grandma|kathy|vicki|heera|neerja|ana|emily)\b/i;
    const want = gender === 'f' ? female : male, avoid = gender === 'f' ? male : female;
    return vs.find(v => want.test(v.name) && !avoid.test(v.name)) || vs.find(v => !avoid.test(v.name)) || vs[0];
  },
  pitchFor(v, gender) {
    if (!v) return 1; const male = /\b(male|david|mark|guy|ryan|thomas|george|daniel|fred|oliver|arthur|james|brian|eric|christopher|william|liam|rishi|tom|lee|gordon)\b/i, female = /\b(female|zira|hazel|susan|sonia|libby|jenny|aria|samantha|karen|moira|tessa|serena|kate|fiona|victoria|allison|ava|emma|amy|olivia|natasha|clara|michelle|martha)\b/i;
    const isM = male.test(v.name) && !female.test(v.name), isF = female.test(v.name);
    if (gender === 'f') return isF ? 1 : isM ? 1.35 : 1.15; return isM ? 1 : isF ? .7 : .85;
  }
};
})();
