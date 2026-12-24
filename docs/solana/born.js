// The app's own code for being born, and for its feet, with the types taken out so that a browser can run it. docs/solana/ has the recipe in words.
/**
 * A Twig is born once. Its phone rolls 16 bytes, the newest finished block on Solana dates them, and the two together make one seed. The seed makes
 * its footprint and picks its colour, and nothing else has a say. So no two are alike, and anybody can work one out again from its birth: the recipe
 * is on docs/solana/.
 *
 * No three.js here, no page and no package. The robot's shader, a flat drawing and whoever moulds the rubber all read the same numbers.
 */
const { PI, abs, acos, atan2, cos, exp, floor, hypot, log, max, min, round, sin, sqrt } = Math, TAU = PI * 2;
/** Worked out the first time somebody wants it. A page that only asks for the block never does, and its bundler can see that and leave the rest of this out. */
const once = (f) => { let v; return () => (v ??= f()); };
/** Somebody who has a copy of Solana's main network, and Solana's own. Theirs turns away anything that says which page it came from, and a browser always does, so it's only here in case. */
export const SERVERS = ['https://solana-rpc.publicnode.com', 'https://api.mainnet-beta.solana.com'];
/** Everything that's ever asked, to the letter. It's the same for everybody, so it says nothing about you or your robot. */
export const ASKED = '{"jsonrpc":"2.0","id":1,"method":"getLatestBlockhash","params":[{"commitment":"finalized"}]}';
const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join(''), unhex = (s) => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
const LETTERS = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
/** A block's hash is 32 bytes, written in letters that can't be mistaken for each other. Anything else comes back as nothing. */
export function hashBytes(s) {
    if (typeof s !== 'string' || s.length < 32 || s.length > 44)
        return null;
    const b = new Uint8Array(32);
    for (const c of s) {
        let k = LETTERS.indexOf(c);
        if (k < 0)
            return null;
        for (let i = 31; i >= 0; i--) {
            k += b[i] * 58;
            b[i] = k & 255;
            k >>= 8;
        }
        if (k)
            return null;
    }
    return b;
}
/** The other way, for a hash that was kept as bytes. */
export function hashText(b) {
    const a = [...b];
    let s = '';
    for (;;) {
        let k = 0, some = false;
        for (let i = 0; i < 32; i++) {
            k = k * 256 + a[i];
            a[i] = floor(k / 58);
            k %= 58;
            some ||= a[i] > 0;
        }
        s = LETTERS[k] + s;
        if (!some)
            break;
    }
    let i = 0;
    while (i < 31 && !b[i]) {
        i++;
        if (s.length < 32)
            s = '1' + s;
    }
    return s;
}
/** A number a block could have. Solana makes two or three a second, so this lasts a few million years, and it always fits in the brain's file. */
const isBlock = (n) => Number.isSafeInteger(n) && n > 0 && n < 2 ** 48;
/** Whether it's a birth at all, whoever it came from. */
export const isBirth = (b) => !!b && Number.isSafeInteger(b.at) && b.at > 0 && b.at < 8.64e15 && Number.isInteger(b.zone) && abs(b.zone) < 1000 && /^[0-9a-f]{32}$/.test(b.dice) && (b.block === undefined && b.hash === undefined || isBlock(b.block) && !!hashBytes(b.hash));
async function newest(url, signal) {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: ASKED, signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }), { result } = await r.json();
    const block = result?.context?.slot, hash = result?.value?.blockhash;
    if (!isBlock(block) || !hashBytes(hash))
        throw new Error('That isn’t a block');
    return { block, hash: hash };
}
/** Born. It asks the first server, and the next one too if the first is slow or says no. If nobody has answered in `most` milliseconds, it's born without a block. It never fails. */
export async function bear(servers = SERVERS, most = 2500) {
    const now = new Date(), b = { at: +now, zone: -now.getTimezoneOffset() || 0, dice: hex(crypto.getRandomValues(new Uint8Array(16))) }, stop = new AbortController();
    let clock;
    const found = await new Promise((done) => {
        let next = 0, left = servers.length;
        if (!left || globalThis.navigator?.onLine === false)
            return done(null); // With no internet there's nobody to ask.
        const ask = () => { const mine = next++; if (mine < servers.length)
            newest(servers[mine], stop.signal).then(done, () => { if (!--left)
                done(null);
            else if (next === mine + 1)
                ask(); }); };
        // A phone that's just opened the app can be stuck for seconds, drawing. That time doesn't count, or the clock would run out with the answer already lying there. It's only born once.
        let last = performance.now(), t = 0;
        clock = setInterval(() => { const n = performance.now(); t += min(n - last, 100); last = n; if (t > most - 25)
            done(null);
        else if (t > most * 0.4 * next)
            ask(); }, 25);
        ask();
    });
    clearInterval(clock);
    stop.abort();
    return { ...b, ...found };
}
/** What every seed starts with, so no other sum in the world can be taken for one. */
export const LABEL = 'A Twig is born';
/** Its seed: SHA-256 of the label, the 32 bytes of the block's hash if it has one, and the phone's 16. */
export const seed = (b) => sha([...new TextEncoder().encode(LABEL), ...(b.hash ? hashBytes(b.hash) : []), ...unhex(b.dice)]);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Born 24 December 2026, 10:54, in Solana block 389,221,004. */
export function words(b) {
    const d = new Date(b.at + b.zone * 6e4), two = (n) => String(n).padStart(2, '0');
    return `Born ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}${b.block ? `, in Solana block ${String(b.block).replace(/\B(?=(\d{3})+$)/g, ',')}` : ''}.`;
}
/** The colours it can be born with. They all sit well with white, with ink and with green buds. */
export const COLOURS = ['#FF6A3D', '#FFB21A', '#FF5C93', '#8A5CF6', '#2F6BFF', '#1FA8F0', '#12B5A6'];
export const colour = (s) => COLOURS[s[31] % COLOURS.length];
/* SHA-256, the usual one. The browser has its own, but it makes you wait and it isn't there without https. */
const roots = /* @__PURE__ */ once(() => {
    const first = [], all = [], f = (x) => (x - floor(x)) * 2 ** 32 | 0;
    for (let n = 2; all.length < 64; n++) {
        let prime = true;
        for (let i = 2; i * i <= n; i++)
            if (n % i === 0) {
                prime = false;
                break;
            }
        if (prime) {
            if (first.length < 8)
                first.push(f(sqrt(n)));
            all.push(f(Math.cbrt(n)));
        }
    }
    return { first, all };
});
function sha(m) {
    const { first, all } = roots(), H = first.slice(), b = new Uint8Array((m.length + 72 >> 6) * 64), v = new DataView(b.buffer), w = new Int32Array(64), rot = (x, n) => x >>> n | x << 32 - n;
    b.set(m);
    b[m.length] = 128;
    v.setUint32(b.length - 4, m.length * 8);
    for (let o = 0; o < b.length; o += 64) {
        let [a, z, c, d, e, f, g, h] = H;
        for (let i = 0; i < 64; i++) {
            if (i < 16)
                w[i] = v.getInt32(o + i * 4);
            else {
                const x = w[i - 15], y = w[i - 2];
                w[i] = w[i - 16] + (rot(x, 7) ^ rot(x, 18) ^ x >>> 3) + w[i - 7] + (rot(y, 17) ^ rot(y, 19) ^ y >>> 10);
            }
            const t = h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + (e & f ^ ~e & g) + all[i] + w[i] | 0, u = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & z ^ a & c ^ z & c) | 0;
            h = g;
            g = f;
            f = e;
            e = d + t | 0;
            d = c;
            c = z;
            z = a;
            a = t + u | 0;
        }
        ;
        [a, z, c, d, e, f, g, h].forEach((x, i) => { H[i] = H[i] + x | 0; });
    }
    const out = new DataView(new ArrayBuffer(32));
    H.forEach((x, i) => out.setInt32(i * 4, x));
    return new Uint8Array(out.buffer);
}
/* ---- its footprint ---- */
/**
 * The sole it's drawn on, in millimetres: half across, half along, and how square its corners are. Looking at the sole, x goes right and y goes up to
 * its toes. That's the foot on your right when it faces you. The other foot has the same one the other way round.
 */
export const SOLE = { x: 22.5, y: 32.5, p: 2.35 };
/**
 * A footprint is this many numbers, four to a texel, and the shader reads the very same ones.
 *
 * 0 wide: from one ridge to the next, in mm. 1 half: half a ridge. 2 odd: where the first ridge falls. 3 join: how softly two middles run together, 0 if there's one.
 * 4, 5 the place it grows from. 6 how far that is from the furthest edge. 7 nothing yet.
 * 8 to 15, and 16 to 23: a soft pill the lines flow round. Where it is, the way it lies (cos, sin), how far it goes each way from there, how much it bends, nothing yet.
 * 24 to 47: six places where a line starts. Where, then 1 or -1 for which way round, or 0 if there isn't one.
 */
export const NUMBERS = 48;
const PILL = 8, START = 24, SOFT = 3.2, CORE = 1.6, BEND = 20, RIM = 0.8, ROUNDED = 1.3;
/** How far inside the edge of the sole you are, near enough, in mm. */
const inside = (x, y) => { const a = abs(x) / SOLE.x, b = abs(y) / SOLE.y, u = a ** (SOLE.p - 1), v = b ** (SOLE.p - 1); return (1 - a * u - b * v) / max(SOLE.p * hypot(u / SOLE.x, v / SOLE.y), 0.02); };
/** How far you are from a pill. It has no corners anywhere, so no line round it can have one. */
const away = (n, i, x, y) => {
    const u = x - n[i], v = y - n[i + 1], p = u * n[i + 2] + v * n[i + 3], q = v * n[i + 2] - u * n[i + 3] - n[i + 6] * (sqrt(BEND * BEND + p * p) - BEND), e = max(n[i + 4] - p, p - n[i + 5]), r = max(e, 0) + SOFT * log(1 + exp(-abs(e) / SOFT));
    return sqrt(q * q + r * r + CORE * CORE);
};
/** How far you are from its middle, or from both of them run together. */
const rings = (n, x, y) => { const d = away(n, PILL, x, y); if (!n[3])
    return d; const e = away(n, PILL + 8, x, y); return min(d, e) - n[3] * log(1 + exp(-abs(d - e) / n[3])); };
/** How many ridges out you are. Going once round a start takes you one ridge further in or out, and that's what makes a spiral, a fork or a line that stops. */
const turns = (n, x, y, but = -1) => { let f = rings(n, x, y) / n[0] + n[2]; for (let i = START; i < NUMBERS; i += 4)
    if (n[i + 2] && i !== but)
        f += n[i + 2] * atan2(y - n[i + 1], x - n[i]) / TAU; return f; };
/** The field: how far inside a ridge you are, in mm. Under 0 is a valley, and off the sole is under 0 too. The ridges stop just short of the edge, with round ends. */
export function ridge(n, x, y, deep = inside(x, y)) {
    let near = 1;
    for (let i = START; i < NUMBERS; i += 4)
        if (n[i + 2]) {
            const r = (x - n[i]) ** 2 + (y - n[i + 1]) ** 2;
            near *= r / (r + 1.4);
        }
    const a = acos(cos(turns(n, x, y) * TAU) * sqrt(near)) / TAU * n[0] - n[1], b = RIM - deep;
    return -max(a, b) - ROUNDED * log(1 + exp(-abs(a - b) / ROUNDED));
}
/** The height at any point: 0 in a valley, 1 along the top of a ridge, and a round shoulder between. */
export const height = (n, x, y) => { const t = max(0, min(1, (ridge(n, x, y) + 0.3) / 1.6)); return t * t * (3 - 2 * t); };
/** The same, for the shader. It fills `sole` with the twelve texels first. */
export const RIDGE = /* @__PURE__ */ (() => /* glsl */ `
vec4 sole[${NUMBERS / 4}];
float soleAway(vec2 at, vec4 a, vec4 b) {
  vec2 d = at - a.xy; float p = dot(d, a.zw), q = dot(d, vec2(-a.w, a.z)) - b.z * (sqrt(${BEND * BEND}. + p * p) - ${BEND}.), e = max(b.x - p, p - b.y), r = max(e, 0.) + ${SOFT} * log(1. + exp(-abs(e) / ${SOFT}));
  return sqrt(q * q + r * r + ${(CORE * CORE).toFixed(4)});
}
float soleRidge(vec2 at) {
  float d = soleAway(at, sole[2], sole[3]), near = 1.;
  if (sole[0].w > 0.) { float e = soleAway(at, sole[4], sole[5]); d = min(d, e) - sole[0].w * log(1. + exp(-abs(d - e) / sole[0].w)); }
  float f = d / sole[0].x + sole[0].z;
  for (int i = ${START / 4}; i < ${NUMBERS / 4}; i++) if (sole[i].z != 0.) { vec2 v = at - sole[i].xy; float r = dot(v, v); if (r > 0.) f += sole[i].z * atan(v.y, v.x) * ${1 / TAU}; near *= r / (r + 1.4); }
  vec2 k = abs(at) / vec2(${SOLE.x}, ${SOLE.y}), u = pow(k, vec2(${SOLE.p - 1}));
  float a = acos(cos(fract(f) * ${TAU}) * sqrt(near)) * ${1 / TAU} * sole[0].x - sole[0].y, b = ${RIM} - (1. - dot(k, u)) / max(${SOLE.p} * length(u / vec2(${SOLE.x}, ${SOLE.y})), .02);
  return -max(a, b) - ${ROUNDED} * log(1. + exp(-abs(a - b) / ${ROUNDED}));
}
float soleHeight(vec2 at) { return smoothstep(-.3, 1.3, soleRidge(at)); }
`)();
/** An endless roll of numbers from 0 to 1 out of the first half of the seed. All of it is whole numbers, so every phone rolls the same. */
function roller(s) {
    const v = new DataView(s.buffer, s.byteOffset);
    let [a, b, c, d] = [0, 4, 8, 12].map((i) => v.getInt32(i));
    const roll = () => { const t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = (c << 21 | c >>> 11) + t | 0; return (t >>> 0) / 2 ** 32; };
    for (let i = 0; i < 12; i++)
        roll();
    return roll;
}
const KINDS = /* @__PURE__ */ 'loop loop loop loop loop snail snail snail twin twin twin twin bean bean bean two two two side side'.split(' ');
/** One go at a footprint of its kind. */
function sketch(roll, kind) {
    const n = new Float32Array(NUMBERS), u = (a, b) => a + (b - a) * roll(), either = () => (roll() < 0.5 ? 1 : -1), forks = [], solid = roll() < 0.5;
    let starts = 0, wide = u(7, 10.4);
    const pill = (i, x, y, from, to, lean, bend) => n.set([x, y, cos(lean), sin(lean), from, to, bend], PILL + i * 8), start = (x, y, way, fork) => { n.set([x, y, way], START + starts++ * 4); forks.push(fork); };
    n[0] = wide;
    n[1] = wide * u(0.28, 0.31);
    // The lines go round the end of something, all the way round something, in from the edge to one middle, in to two that hold on to each other, round two, or round a middle that's off to one side.
    if (kind === 'loop') {
        const x = u(-6, 6), y = u(-10, 12), lean = u(0, TAU);
        pill(0, x, y, 0, 200, lean, u(-0.55, 0.55));
        if (roll() < 0.3)
            start(x, y, either(), true);
    }
    else if (kind === 'bean') {
        const h = u(5, 13);
        pill(0, u(-6, 6), u(-10, 12), -h, h, u(0, PI), u(-0.7, 0.7));
    }
    else if (kind === 'side') {
        const lean = u(0, TAU), x = cos(lean) * 15, y = sin(lean) * 24, h = u(2, 9);
        pill(0, x, y, -h, h, lean + PI / 2, u(-0.5, 0.5));
        if (roll() < 0.4)
            start(x, y, either(), true);
    }
    else if (kind === 'snail') {
        const x = u(-7, 7), y = u(-11, 13), h = u(0, 6);
        pill(0, x, y, -h, h, u(0, PI), 0);
        start(x, y, either(), true);
    }
    else if (kind === 'twin') {
        const x = u(-6, 6), y = u(-9, 11), h = u(3, 11), lean = u(0, PI), way = either();
        pill(0, x, y, -h, h, lean, u(-0.5, 0.5));
        for (const s of [h, -h])
            start(x + cos(lean) * s, y + sin(lean) * s, way, true);
    }
    else {
        const lean = PI / 2 + u(-0.75, 0.75), g = u(11.5, 16), x = u(-2, 2), y = u(-3, 4), way = either(), k = roll();
        n[3] = 3.5;
        for (const s of [1, -1]) {
            const h = u(0, 5), a = x + cos(lean) * g * s, b = y + sin(lean) * g * s;
            pill(s < 0 ? 1 : 0, a, b, -h, h, u(0, PI), 0);
            if (k > 0.35)
                start(a, b, s > 0 || k > 0.7 ? way : -way, true);
        }
    }
    const core = starts, two = n[3] > 0;
    n[4] = two ? (n[PILL] + n[PILL + 8]) / 2 : n[PILL];
    n[5] = two ? (n[PILL + 1] + n[PILL + 9]) / 2 : n[PILL + 1];
    if (two) { // where the two meet is the middle of a line, or of a gap. Half way between those is a pinch
        let far = 0, x = 0, y = 0;
        for (let i = 0; i <= 40; i++) {
            const a = n[PILL] + (n[PILL + 8] - n[PILL]) * i / 40, b = n[PILL + 1] + (n[PILL + 9] - n[PILL + 1]) * i / 40, d = rings(n, a, b);
            if (d > far) {
                far = d;
                x = a;
                y = b;
            }
        }
        if (!core) {
            const gap = far - rings(n, n[PILL], n[PILL + 1]);
            wide = gap * 2 / max(2, round(gap * 2 / wide));
            n[1] *= wide / n[0];
            n[0] = wide;
        }
        n[2] = (solid ? 0 : 0.5) - turns(n, x, y);
    }
    else
        n[2] = core ? roll() : (solid ? 0 : 0.5) - rings(n, n[4], n[5]) / wide + u(-0.06, 0.06);
    n[2] -= floor(n[2]);
    // The odd fork and the odd stop, out where there's room for them. Each slides along until a line really stops there, or really forks.
    const more = min(two ? 1 : 4, max(1, round(u(0.6, 1.5) * 30 / wide - 1.8)));
    for (let go = 0; starts < core + more && go < 60; go++) {
        const x = u(-17, 17), y = u(-27, 27), at = START + starts * 4;
        if (inside(x, y) < 6 || min(away(n, PILL, x, y), two ? away(n, PILL + 8, x, y) : 99) < wide * 1.25)
            continue;
        let room = true;
        for (let i = START; i < at; i += 4)
            room &&= hypot(n[i] - x, n[i + 1] - y) > wide * 1.8;
        if (room)
            start(x, y, either(), roll() < 0.5);
    }
    for (let go = 0; go < 8; go++)
        for (let k = core; k < starts; k++) {
            const i = START + k * 4, x = n[i], y = n[i + 1], e = 0.05, a = rings(n, x + e, y) - rings(n, x - e, y), b = rings(n, x, y + e) - rings(n, x, y - e), g = hypot(a, b) || 1, off = turns(n, x, y, i) + n[i + 2] * atan2(b, a) / TAU + (forks[k] ? 0.25 : -0.25), d = (off - round(off)) * wide * 0.9;
            n[i] -= a / g * d;
            n[i + 1] -= b / g * d;
        }
    for (let k = 0; k < starts; k++) {
        const i = START + k * 4;
        if (k >= core && inside(n[i], n[i + 1]) < 4.8)
            return null;
        for (let j = START; j < i; j += 4)
            if (hypot(n[i] - n[j], n[i + 1] - n[j + 1]) < wide * (i < START + core * 4 ? 0.5 : 1.3))
                return null;
    }
    n[6] = max(...around().map(([x, y]) => hypot(x - n[4], y - n[5]))) + GRAZE;
    return n;
}
/* The sole as squares, 0.75 mm across, and how far each one is from the edge. */
const GRID = 0.75, squares = /* @__PURE__ */ once(() => {
    const X = Math.ceil(SOLE.x * 2 / GRID), Y = Math.ceil(SOLE.y * 2 / GRID);
    return { X, Y, beside: [-X, 1 - X, 1, X + 1, X, X - 1, -1, -X - 1], places: Array.from({ length: X * Y }, (_, i) => { const x = (i % X + 0.5) * GRID - SOLE.x, y = (floor(i / X) + 0.5) * GRID - SOLE.y; return [x, y, inside(x, y)]; }) };
});
/* 512 places going round it, a third of a mm apart, just far enough in that a line which only grazes the rim is at its thickest there: 0.06 high when it's 0.8 mm across. */
const HAIR = 0.065, GRAZE = 1.74, edge = (a) => (abs(cos(a) / SOLE.x) ** SOLE.p + abs(sin(a) / SOLE.y) ** SOLE.p) ** (-1 / SOLE.p), around = /* @__PURE__ */ once(() => Array.from({ length: 512 }, (_, i) => { const a = i / 512 * TAU, r = edge(a) - GRAZE; return [cos(a) * r, sin(a) * r]; }));
/**
 * Whether it's good enough to be born with. No crumbs, no pinches and no puddles: rubber can't hold a line or a gap thinner than 0.8 mm, and an eye
 * likes them all about the same.
 */
function good(n) {
    // Round the rim first. That's where the crumbs are, and the threads: a neck that only just holds, or a long thin tail. It saves looking at the rest, too.
    const { X, Y, beside, places } = squares(), rim = around().map(([x, y]) => ridge(n, x, y)), by = (i, k) => rim[(i + k + rim.length) % rim.length], bad = (v, i) => {
        const a = by(i, -1), b = by(i, 1);
        return v > a && v >= b ? v > -0.12 && v < 0.35 : v > 0 && (v < a && v <= b ? v < 0.1 : v < HAIR && max(a, b, by(i, -2), by(i, 2)) < HAIR);
    };
    if (rim.some(bad))
        return false;
    const d = new Float32Array(X * Y).fill(NaN), seen = new Uint8Array(X * Y), stack = [], wide = new Float32Array(X * Y);
    for (let i = 0; i < d.length; i++) {
        const [x, y, deep] = places[i];
        if (deep > 0.2)
            d[i] = ridge(n, x, y, deep);
    }
    for (let i = 0; i < d.length; i++) { // every line and every hole on its own
        if (seen[i] || d[i] !== d[i])
            continue;
        const up = d[i] > 0;
        let top = 0, size = 0, open = false;
        stack.push(i);
        seen[i] = 1;
        while (stack.length) {
            const a = stack.pop(), x = a % X;
            size++;
            top = max(top, abs(d[a]));
            if (places[a][2] < 1)
                open = true;
            for (const b of [x ? a - 1 : -1, x < X - 1 ? a + 1 : -1, a - X, a + X])
                if (b >= 0 && b < d.length && !seen[b] && d[b] === d[b] && d[b] > 0 === up) {
                    seen[b] = 1;
                    stack.push(b);
                }
        }
        if (up ? top < 0.42 || size < 34 : !open && (top < 0.7 || size < 16))
            return false;
    }
    // A pinch is a pass: uphill two ways and downhill the other two. A low peak is a crumb and a shallow pit is a pinhole, even when they're too small for a square to land on.
    for (let j = 1; j < Y - 1; j++)
        for (let i = 1; i < X - 1; i++) {
            const a = j * X + i, v = d[a], deep = places[a][2];
            if (!(v > -0.55 && v < 0.55))
                continue;
            let flips = 0, last = d[a - X - 1] > v;
            for (const b of beside) {
                const up = d[a + b] > v;
                if (up !== last)
                    flips++;
                last = up;
            }
            if (flips ? flips > 3 && v > (deep < 2 ? 0 : -0.45) && v < (deep < 3 ? 0.18 : 0.45) : last ? v > -0.42 : v < 0.42)
                return false;
        }
    // A puddle is a place where lines have run together: too far from any gap.
    const far = (i, by) => (i < 0 || i >= d.length ? 0 : wide[i] + by), most = n[0] * 0.5 + (n[3] ? 1.7 : 0.75);
    for (let i = 0; i < d.length; i++)
        wide[i] = d[i] > 0 ? min(far(i - 1, 1), far(i - X, 1), far(i - X - 1, 1.41), far(i - X + 1, 1.41)) : 0;
    for (let i = d.length - 1; i >= 0; i--)
        if (d[i] > 0) {
            wide[i] = min(wide[i], far(i + 1, 1), far(i + X, 1), far(i + X + 1, 1.41), far(i + X - 1, 1.41));
            if (wide[i] * GRID > most)
                return false;
        }
    return true;
}
function* goes(s) { const roll = roller(s), kind = KINDS[floor(roll() * KINDS.length)]; for (;;) {
    const n = sketch(roll, kind);
    if (n && good(n))
        return n;
    yield;
} }
/** Its footprint. The seed says which kind, then has as many goes as it takes to get a good one, all out of the same roll. So the same seed always ends up with the same one. */
export function footprint(s) { for (const g = goes(s);;) {
    const r = g.next();
    if (r.done)
        return r.value;
} }
/** The same one, a bit at a time, so nothing on the screen has to stop for it. Some take fifty goes, so if it's kept waiting a long time for its turn it does more in each, and never holds up the next picture by more than a third. */
export async function footprintSoon(s) {
    let from = performance.now(), much = 6;
    for (const g = goes(s);;) {
        const r = g.next();
        if (r.done)
            return r.value;
        const n = performance.now();
        if (n - from < much)
            continue;
        await new Promise((go) => setTimeout(go));
        from = performance.now();
        much = max(6, (from - n) / 3);
    }
}
/**
 * The flat drawing: its ridges as one path, for an SVG or a Path2D, in a box 45 across and 65 down with its toes at the top. Fill it with the even-odd rule.
 * For its other foot, turn it round: `scale(-1 1)`.
 */
export function outline(n, step = 0.4) {
    const X = Math.ceil(SOLE.x * 2 / step) + 1, Y = Math.ceil(SOLE.y * 2 / step) + 1, d = new Float32Array(X * Y), next = new Map(), at = (i, j) => d[j * X + i];
    for (let j = 0; j < Y; j++)
        for (let i = 0; i < X; i++)
            d[j * X + i] = i && j && i < X - 1 && j < Y - 1 ? ridge(n, i * step - SOLE.x, SOLE.y - j * step) : -1;
    // Round every square, joining up the places where the edge of a ridge crosses its sides, always with the ridge on the same hand.
    for (let j = 0; j < Y - 1; j++)
        for (let i = 0; i < X - 1; i++) {
            const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], up = c.map((v) => v > 0), cross = [];
            for (let k = 0; k < 4; k++) {
                const m = (k + 1) % 4;
                if (up[k] === up[m])
                    continue;
                const t = c[k] / (c[k] - c[m]), side = [(j * X + i) * 2, (j * X + i + 1) * 2 + 1, ((j + 1) * X + i) * 2, (j * X + i) * 2 + 1][k];
                cross.push([side, (i + (k === 0 ? t : k === 1 ? 1 : k === 2 ? 1 - t : 0)) * step, (j + (k === 0 ? 0 : k === 1 ? t : k === 2 ? 1 : 1 - t)) * step, up[k]]);
            }
            const mid = c[0] + c[1] + c[2] + c[3] > 0;
            for (let k = 0; k < cross.length; k++) {
                if (!cross[k][3])
                    continue;
                const to = cross[(k + (cross.length === 4 && !mid ? 3 : 1)) % cross.length];
                next.set(cross[k][0], [to[0], cross[k][1], cross[k][2]]);
            }
        }
    let out = '';
    const r = (v) => String(round(v * 100) / 100);
    while (next.size) {
        let k = next.keys().next().value, first = true;
        for (let go; (go = next.get(k)); k = go[0]) {
            next.delete(k);
            out += `${first ? 'M' : 'L'}${r(go[1])} ${r(go[2])}`;
            first = false;
        }
        out += 'Z';
    }
    return out;
}
