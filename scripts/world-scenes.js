// Vector illustrations for the 24 parallel worlds.
const W = 168;
const H = 118;
const ease = t => t * t * (3 - 2 * t);
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const lerp = (a, b, t) => a + (b - a) * t;

function line(ctx, points, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const p of points.slice(1)) ctx.lineTo(...p);
    ctx.stroke();
}

function point(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

function text(ctx, value, x, y, color, size = 8) {
    ctx.font = "500 " + size + "px 'JetBrains Mono', monospace";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
}

function runner(ctx, x, y, color, stride) {
    const foot = stride ? 1 : -1;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y) - 12, 4, 4);
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 7, 6, 4);
    line(ctx, [[x, y - 4], [x - 2 * foot, y - 1], [x - 4 * foot, y - 1]], color, 2);
    line(ctx, [[x + 2, y - 4], [x + 2 + 3 * foot, y]], color, 2);
}

function economics(ctx, t, color) {
    line(ctx, [[23, 38], [23, 92], [147, 92]], "#768da7");
    text(ctx, "P", 12, 42, "#92a8c2");
    text(ctx, "Q", 144, 104, "#92a8c2");
    line(ctx, [[32, 83], [137, 39]], color, 1.35);
    line(ctx, [[32, 39], [137, 83]], "#a8c9f3", 1.35);
    ctx.save();
    ctx.setLineDash([2, 3]);
    line(ctx, [[23, 61], [84.5, 61], [84.5, 92]], "#6f89a5");
    ctx.restore();
    const x = lerp(36, 84.5, ease(t));
    const y = lerp(41, 61, ease(t));
    point(ctx, x, y, 6, "rgba(255, 204, 151, 0.19)");
    point(ctx, x, y, 2.6, "#ffe3be");
    text(ctx, "EQUILIBRIUM", 91, 63, "#ffe3be");
}

function gaming(ctx, t, color) {
    const platforms = [[19, 50, 90], [62, 94, 76], [109, 149, 57]];
    for (const [left, right, y] of platforms) {
        line(ctx, [[left, y], [right, y], [right, y + 4], [left, y + 4]], color);
    }
    line(ctx, [[143, 57], [143, 35], [156, 39], [143, 44]], "#deecff");
    const stage = Math.min(1, Math.floor(t * 2));
    const p = Math.min(1, t * 2 - stage);
    const x = lerp(stage ? 83 : 28, stage ? 134 : 83, p);
    const y = lerp(stage ? 75 : 89, stage ? 56 : 75, p) - Math.sin(p * Math.PI) * 18;
    runner(ctx, x, y, "#e5fff7", Math.floor(t * 12) % 2);
    text(ctx, "LEVEL 01", 19, 109, color);
}

function technology(ctx, t, color) {
    const trace = [[19, 66], [45, 66], [61, 49], [105, 49], [123, 66], [147, 66]];
    const bottom = [[32, 92], [50, 92], [64, 77], [103, 77], [115, 92], [138, 92]];
    line(ctx, trace, color, 1.4);
    line(ctx, bottom, "#597ca9");
    for (const [x, y] of [trace[0], trace.at(-1), bottom[0], bottom.at(-1)]) {
        point(ctx, x, y, 2.1, color);
    }
    ctx.fillStyle = "#152943";
    ctx.fillRect(68, 55, 31, 16);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(68, 55, 31, 16);
    text(ctx, "I/O", 76, 66, "#e1ecff");
    const step = Math.min(trace.length - 2, Math.floor(t * (trace.length - 1)));
    const part = t * (trace.length - 1) - step;
    const x = lerp(trace[step][0], trace[step + 1][0], part);
    const y = lerp(trace[step][1], trace[step + 1][1], part);
    point(ctx, x, y, 6, "rgba(166, 211, 255, 0.2)");
    point(ctx, x, y, 2.5, "#e5f2ff");
    text(ctx, t > 0.96 ? "OUTPUT ON" : "SIGNAL IN TRANSIT", 19, 109, color);
}

function ideas(ctx, t, color) {
    const shift = lerp(22, 0, ease(t));
    ctx.save();
    ctx.translate(-shift, 0);
    line(ctx, [[82, 40], [58, 55], [57, 70], [72, 84], [74, 93], [83, 93]], color, 1.4);
    ctx.restore();
    ctx.save();
    ctx.translate(shift, 0);
    line(ctx, [[82, 40], [106, 55], [107, 70], [92, 84], [90, 93], [83, 93]], "#b2d8fa", 1.4);
    ctx.restore();
    if (t > 0.65) {
        ctx.globalAlpha *= (t - 0.65) / 0.35;
        point(ctx, 82, 66, 12, "rgba(255, 232, 174, 0.12)");
        line(ctx, [[75, 68], [81, 72], [89, 64]], "#fff3d2", 1.4);
        for (const ray of [[[82, 30], [82, 25]], [[51, 44], [46, 41]], [[113, 44], [118, 41]]]) {
            line(ctx, ray, "#e8c994");
        }
        line(ctx, [[77, 99], [88, 99]], color);
    }
}

function crossover(ctx, t, color) {
    line(ctx, [[21, 37], [21, 97], [148, 97]], "#7692ac");
    text(ctx, "P", 11, 41, "#a4b8cb");
    text(ctx, "Q", 146, 108, "#a4b8cb");
    const terrain = [[26, 50], [54, 50], [54, 63], [89, 63], [89, 76], [121, 76], [121, 88], [150, 88]];
    line(ctx, terrain, color, 1.55);
    ctx.save();
    ctx.setLineDash([3, 4]);
    line(ctx, [[33, 87], [140, 37]], "#779ecd");
    ctx.restore();

    const segments = [[29, 54, 50], [54, 89, 63], [89, 121, 76], [121, 140, 88]];
    const step = Math.min(3, Math.floor(t * 4));
    const progress = t * 4 - step;
    const [a, b, y] = segments[step];
    const x = lerp(a, b, progress);
    const jump = Math.sin(progress * Math.PI) * 7;
    runner(ctx, x - 3, y - jump, "#eefbf5", Math.floor(t * 18) % 2);
    const price = lerp(51, 88, t);
    point(ctx, 21, price, 2.5, "#ffd294");
    text(ctx, "MARKET LEVEL", 36, 108, "#ffd294");
}


function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function dashed(ctx, points, color) {
    ctx.save();
    ctx.setLineDash([3, 3]);
    line(ctx, points, color);
    ctx.restore();
}

function status(ctx, label, color) {
    text(ctx, label, 15, 109, color);
}

function settings(ctx, t, c) {
    const fit = ease(clamp((t - 0.18) / 0.60, 0, 1));
    const size = lerp(8, 3, fit);
    const gap = lerp(4, 23, fit);
    line(ctx, [[17, 79], [151, 79]], "#567994");
    for (let y = 78; y > 34; y -= size + 2) {
        for (let x = 89; x < 118; x += size + 2) {
            if (y > 79 - gap && x < 104) continue;
            rect(ctx, x, y - size, size, size, "#4b7791");
        }
    }
    const x = t < 0.72 ? lerp(24, 76, clamp(t / 0.26, 0, 1)) : lerp(76, 141, (t - 0.72) / 0.28);
    runner(ctx, x, 78, "#ecfff9", Math.floor(t * 16) % 2);
    line(ctx, [[19, 93], [147, 93]], "#52748d");
    point(ctx, lerp(25, 138, fit), 93, 3, c);
    status(ctx, fit > 0.96 ? "DOOR OPEN  /  FINE PIXELS" : "RESOLUTION  /  COARSE PIXELS", c);
}

function caravan(ctx, t, c) {
    const lanes = [42, 61, 80];
    for (let i = 0; i < lanes.length; i++) {
        const y = lanes[i];
        dashed(ctx, [[19, 61], [39, y], [110, y], [128, 61]], "#58738e");
        const travel = clamp(t * 1.4 - i * 0.16, 0, 1);
        if (travel < 1) {
            const x = lerp(22, 128, travel);
            const py = lerp(61, y, Math.min(1, travel * 5, (1 - travel) * 5));
            rect(ctx, x - 3, py - 2, 6, 4, c);
        } else {
            rect(ctx, 130, 46 + i * 10, 21, 8, c);
        }
    }
    line(ctx, [[127, 40], [155, 40], [155, 79], [127, 79], [127, 40]], "#c4d7ef");
    status(ctx, t > 0.94 ? "3 / 3  ·  FILE ASSEMBLED" : "CHUNKS IN TRANSIT", c);
}

function bottleneck(ctx, t, c) {
    const release = ease(clamp((t - 0.34) / 0.66, 0, 1));
    line(ctx, [[16, 43], [76, 43], [91, 53], [151, 53]], "#58738e");
    line(ctx, [[16, 77], [76, 77], [91, 67], [151, 67]], "#58738e");
    if (t > 0.34) line(ctx, [[76, 78], [100, 90], [151, 90]], c);
    for (let i = 0; i < 6; i++) {
        const x = 22 + i * 9 + release * (78 + i * 3);
        const y = i % 2 && x > 83 ? lerp(60, 90, clamp((x - 83) / 32, 0, 1)) : 60;
        point(ctx, x, y, 2.7, c);
    }
    status(ctx, t > 0.65 ? "SECOND ROUTE ACTIVE" : "6 PACKETS / 1 ROUTE", c);
}

function bugs(ctx, t, c) {
    for (let i = 0; i < 4; i++) {
        const y = 42 + i * 12;
        rect(ctx, 27, y, 9, 2, "#5f7894");
        rect(ctx, 42, y, 40 + (i % 3) * 13, 2, "#849dba");
        rect(ctx, 120, y, 10, 2, "#5f7894");
    }
    const row = Math.min(3, Math.floor(t * 4));
    const x = t > 0.83 ? 119 : 54 + ((t * 130) % 47);
    const y = 40 + row * 12;
    point(ctx, x, y, 3.2, t > 0.83 ? c : "#f7aa92");
    if (t > 0.83) line(ctx, [[128, 80], [132, 84], [141, 74]], c, 1.7);
    status(ctx, t > 0.83 ? "TEST PASSED  /  GLITCH CAUGHT" : "TRACE THE GLITCH", c);
}

function forge(ctx, t, c) {
    const blocks = [[65, 49, 17, 9], [85, 49, 18, 9], [60, 61, 48, 8], [60, 72, 48, 8]];
    blocks.forEach(([x, y, w, h], i) => {
        const p = ease(clamp(t * 1.6 - i * 0.14, 0, 1));
        rect(ctx, lerp(i % 2 ? 142 : 15, x, p), lerp(i < 2 ? 34 : 90, y, p), w, h, i % 2 ? c : "#7aa0c5");
    });
    if (t > 0.72) {
        point(ctx, 84, 68, 3, "#fff2c6");
        line(ctx, [[109, 68], [132, 68], [145, 55]], c);
    }
    status(ctx, t > 0.78 ? "ASSEMBLY ONLINE" : "ASSEMBLING MODULES", c);
}

function forks(ctx, t, c) {
    const top = [[20, 65], [47, 65], [68, 44], [107, 44], [126, 65], [148, 65]];
    const bottom = [[47, 65], [68, 86], [107, 86], [126, 65]];
    line(ctx, top, c, 1.25);
    line(ctx, bottom, "#83a4e8", 1.25);
    const x = lerp(49, 127, ease(t));
    const separation = Math.sin(t * Math.PI) * 20;
    point(ctx, x, 65 - separation, 2.8, c);
    point(ctx, x, 65 + separation, 2.8, "#c8dcff");
    if (t > 0.87) point(ctx, 126, 65, 6, "rgba(174, 225, 255, 0.28)");
    status(ctx, t > 0.87 ? "MERGE CLEAN" : "TWO BRANCHES, ONE BUILD", c);
}

function cache(ctx, t, c) {
    const first = [[21, 65], [43, 40], [120, 40], [146, 65]];
    const fast = [[21, 65], [146, 65]];
    dashed(ctx, first, "#7291b2");
    if (t > 0.55) line(ctx, fast, c);
    const p = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45;
    const x = lerp(21, 146, p);
    const y = t < 0.55 ? 65 - 25 * Math.min(1, p * 5, (1 - p) * 5) : 65;
    point(ctx, x, y, 3, c);
    text(ctx, "A", 16, 77, "#a5bdd7");
    text(ctx, "B", 143, 77, "#a5bdd7");
    status(ctx, t > 0.55 ? "REPEAT REQUEST / SHORTCUT" : "FIRST REQUEST / LONG ROUTE", c);
}

function rulebreaker(ctx, t, c) {
    const flip = ease(clamp((t - 0.32) / 0.48, 0, 1));
    line(ctx, [[19, 43], [148, 43]], flip > 0.5 ? c : "#6382a4");
    line(ctx, [[19, 86], [148, 86]], flip > 0.5 ? "#6382a4" : c);
    rect(ctx, 80, 61, 12, 25, "#578096");
    const x = t < 0.32 ? lerp(25, 72, t / 0.32) : lerp(72, 138, flip);
    ctx.save();
    ctx.translate(x, lerp(86, 43, flip));
    ctx.scale(1, flip > 0.5 ? -1 : 1);
    runner(ctx, 0, -1, "#e6fff6", Math.floor(t * 18) % 2);
    ctx.restore();
    status(ctx, flip > 0.5 ? "GRAVITY REVERSED" : "DEAD END / FLIP THE RULE", c);
}

function graft(ctx, t, c) {
    const p = ease(t);
    line(ctx, [[20, 87], [44, 67], [65, 67], [84, 49]], c, 1.4);
    line(ctx, [[148, 87], [124, 68], [105, 68], [84, 49]], "#94b7ef", 1.4);
    line(ctx, [[44, 67], [39, 52], [29, 46]], "#7996b5");
    line(ctx, [[124, 68], [130, 52], [139, 45]], "#7996b5");
    if (t > 0.28) {
        line(ctx, [[84, 49], [84, lerp(49, 33, p)]], "#e0fbf4");
        point(ctx, 84, lerp(49, 33, p), 2 + p * 2.5, c);
    }
    status(ctx, t > 0.7 ? "NEW NODE / COMBINED SKILL" : "TWO BRANCHES CONVERGE", c);
}

function feedback(ctx, t, c) {
    const amp = 5 + 14 * Math.min(1, t * 2) - 12 * clamp((t - 0.5) * 2, 0, 1);
    const wave = Array.from({ length: 33 }, (_, i) => [
        19 + i * 4, 57 + Math.sin(i * 0.57) * amp * (0.45 + i / 48)
    ]);
    line(ctx, wave, c, 1.2);
    line(ctx, [[144, 71], [144, 86], [23, 86], [23, 74]], "#6d92b6");
    point(ctx, lerp(144, 23, t), 86, 2.7, "#ffe0a4");
    status(ctx, t > 0.57 ? "BALANCING SIGNAL" : "AMPLIFYING FEEDBACK", c);
}

function risk(ctx, t, c) {
    const split = ease(clamp((t - 0.2) / 0.6, 0, 1));
    const dice = [[47, 50, 1], [76, 53, 2], [105, 50, 3]];
    for (const [x, y, faces] of dice) {
        const px = lerp(74, x, split);
        const size = lerp(27, 19, split);
        rect(ctx, px, y, size, size, "#17344d");
        ctx.strokeStyle = c;
        ctx.strokeRect(px, y, size, size);
        for (let i = 0; i < faces; i++) point(ctx, px + 4 + i * 5, y + size / 2, 1.2, c);
    }
    line(ctx, [[25, 87], [143, 87]], "#536f90");
    point(ctx, lerp(37, 84, split), 87, 2.5, "#ffdb9c");
    status(ctx, split > 0.9 ? "AVERAGE NEAR THE CENTER" : "SPLITTING THE RISK", c);
}

function practice(ctx, t, c) {
    line(ctx, [[16, 85], [59, 85]], "#799ac0");
    line(ctx, [[107, 73], [152, 73]], c);
    for (const [x, y] of [[57, 75], [71, 67], [84, 69]]) runner(ctx, x, y, "rgba(174, 208, 236, 0.21)", true);
    const x = lerp(25, 137, t);
    const y = lerp(85, 73, t) - Math.sin(t * Math.PI) * 31;
    runner(ctx, x, y, c, Math.floor(t * 14) % 2);
    status(ctx, t > 0.9 ? "ATTEMPT 04 / LANDED" : "TRY, ADJUST, REPEAT", c);
}

function focus(ctx, t, c) {
    const points = [[20, 63], [35, 63], [50, 63], [65, 63], [80, 63], [95, 63], [110, 63], [125, 63], [108, 48], [108, 78]];
    points.forEach(([x, y], i) => {
        const p = ease(clamp(t * 1.4 - i * 0.03, 0, 1));
        point(ctx, lerp(19 + ((i * 53) % 133), x + 8, p), lerp(39 + ((i * 19) % 53), y, p), 2, c);
    });
    if (t > 0.85) {
        line(ctx, [[26, 63], [125, 63], [110, 49]], c, 1.4);
        line(ctx, [[125, 63], [110, 77]], c, 1.4);
    }
    status(ctx, t > 0.85 ? "NEXT NODE IN FOCUS" : "ALIGNING THE SIGNALS", c);
}

function door(ctx, t, c) {
    for (const [x, color] of [[31, c], [101, "#6a89a7"]]) {
        line(ctx, [[x, 87], [x, 43], [x + 31, 43], [x + 31, 87], [x, 87]], color, 1.25);
    }
    const p = ease(t);
    line(ctx, [[32, 44], [lerp(61, 48, p), lerp(44, 51, p)], [lerp(61, 48, p), lerp(87, 94, p)], [32, 87]], c);
    ctx.save();
    ctx.globalAlpha *= 1 - p * 0.78;
    dashed(ctx, [[116, 83], [129, 70], [149, 70]], "#bdd3e9");
    ctx.restore();
    status(ctx, t > 0.76 ? "THE OTHER PATH WAS THE COST" : "TWO ROUTES / CHOOSE ONE", c);
}

function inflation(ctx, t, c) {
    const price = 1 + Math.min(2, Math.floor(t * 3));
    point(ctx, 29, 64, 12, "#684b36");
    point(ctx, 29, 64, 8, "#f5ca86");
    text(ctx, "3", 27, 67, "#28354a", 8);
    for (let i = 0; i < 3; i++) {
        const x = 63 + i * 32;
        const available = i < Math.floor(3 / price);
        rect(ctx, x, 57, 15, 14, available ? c : "#314b65");
        line(ctx, [[x + 7, 54], [x + 7, 74]], available ? "#e8fff8" : "#55718e");
        text(ctx, String(price), x + 5, 85, "#ffd9a3");
    }
    status(ctx, "3 COINS BUY " + Math.floor(3 / price) + " POWER-UPS", c);
}

function trade(ctx, t, c) {
    line(ctx, [[15, 70], [52, 70], [59, 85], [15, 85]], "#779ac1");
    line(ctx, [[153, 70], [115, 70], [108, 85], [153, 85]], "#779ac1");
    const x = lerp(45, 124, ease(t));
    line(ctx, [[x - 10, 76], [x + 10, 76], [x + 6, 82], [x - 5, 82], [x - 10, 76]], c);
    line(ctx, [[x, 75], [x, 60], [x + 8, 70], [x, 70]], "#f4d6a0");
    for (const px of [30, 131]) {
        line(ctx, [[px - 8, 66], [px, 53], [px + 8, 66]], c);
        if (t > 0.8) line(ctx, [[px - 8, 65], [px - 8, 72], [px + 8, 72], [px + 8, 65]], c);
    }
    status(ctx, t > 0.8 ? "BOTH BLUEPRINTS COMPLETE" : "TRADING THE MISSING PIECES", c);
}

function auction(ctx, t, c) {
    for (const [i, x] of [47, 83, 119].entries()) {
        const winning = i === 1;
        const height = lerp(5, winning ? 41 : 17 + i * 3, ease(t));
        rect(ctx, x - 7, 87 - height, 14, height, t > 0.8 && !winning ? "#37516e" : c);
        text(ctx, "ABC"[i], x - 3, 99, "#acc2d9");
    }
    if (t > 0.76) line(ctx, [[68, 42], [83, 29], [98, 42]], "#ffe5b0");
    status(ctx, t > 0.85 ? "ONE SPOTLIGHT / BID B WINS" : "THREE SIGNALS BID", c);
}

function collision(ctx, t, c) {
    const p = ease(t);
    const game = [[20, 83], [44, 83], [44, 68], [73, 68], [73, 53], [107, 53], [107, 72], [146, 72]];
    const circuit = [[20, 42], [57, 42], [57, 56], [89, 56], [89, 75], [132, 75], [132, 89], [146, 89]];
    line(ctx, game.map(([x, y]) => [x, y - 8 * p]), c, 1.3);
    line(ctx, circuit.map(([x, y]) => [x, y + 8 * p]), "#a6c6fc", 1.3);
    point(ctx, lerp(25, 140, p), 62 + Math.sin(p * Math.PI * 3) * 11, 2.6, "#f9dca5");
    status(ctx, t > 0.76 ? "NEW LEVEL / CIRCUIT MAZE" : "OVERLAYING TWO RULE SETS", c);
}

function brain(ctx, t, c) {
    const silhouette = [[84, 41], [73, 37], [59, 40], [48, 46], [45, 54], [36, 61], [39, 73], [50, 80], [62, 78], [70, 87], [84, 82], [98, 87], [106, 78], [118, 80], [129, 73], [132, 61], [123, 54], [120, 46], [109, 40], [95, 37], [84, 41]];
    const formed = ease(clamp(t * 3.6, 0, 1));
    const disperse = ease(clamp((t - 0.69) / 0.31, 0, 1));
    const points = silhouette.map(([x, y], i) => [
        lerp(20 + (i * 39) % 128, x, formed) + (x - 84) * disperse * 0.5,
        lerp(34 + (i * 23) % 61, y, formed) + (y - 59) * disperse * 0.7
    ]);
    ctx.save();
    ctx.globalAlpha *= 1 - disperse * 0.72;
    line(ctx, points, c, 1.2);
    if (formed > 0.85 && disperse < 0.5) {
        line(ctx, [[84, 43], [81, 55], [87, 65], [82, 78]], "#93b3e7");
        line(ctx, [[51, 55], [62, 52], [68, 58], [60, 68], [66, 74]], "#93b3e7");
        line(ctx, [[115, 55], [105, 51], [98, 58], [107, 67], [100, 74]], "#93b3e7");
    }
    for (const [x, y] of points) point(ctx, x, y, 1.4, c);
    ctx.restore();
    status(ctx, "ONE BRAIN / MANY WORLDS", c);
}

const palette = { mint: "#a9e3cc", amber: "#edc790", blue: "#a9c9fa", lilac: "#d5c9ee" };
const entries = [
    [1, "EQUILIBRIUM", "amber", economics, 1100],
    [2, "LEVEL 01", "mint", gaming, 1600],
    [3, "SIGNAL IN TRANSIT", "blue", technology, 1250],
    [4, "IDEA SPARK", "lilac", ideas, 1300],
    [5, "MARKET LEVEL", "mint", crossover, 2700],
    [6, "SETTINGS DUNGEON", "mint", settings, 2500],
    [7, "PACKET CARAVAN", "blue", caravan, 2000],
    [8, "BOTTLENECK", "amber", bottleneck, 1750],
    [9, "BUG HUNT", "mint", bugs, 1450],
    [10, "BUILD FORGE", "amber", forge, 1500],
    [11, "FORKED TIMELINE", "blue", forks, 1350],
    [12, "CACHE GHOST", "lilac", cache, 1500],
    [13, "RULEBREAKER", "mint", rulebreaker, 1850],
    [14, "SKILL TREE GRAFT", "mint", graft, 1450],
    [15, "FEEDBACK GARDEN", "blue", feedback, 1750],
    [16, "RISK DICE", "amber", risk, 1600],
    [17, "PRACTICE LOOP", "lilac", practice, 1600],
    [18, "FOCUS LENS", "blue", focus, 1300],
    [19, "OPPORTUNITY DOOR", "amber", door, 1700],
    [20, "INFLATION ARCADE", "amber", inflation, 2050],
    [21, "TRADE BRIDGE", "mint", trade, 1800],
    [22, "ATTENTION AUCTION", "blue", auction, 1500],
    [23, "IDEA COLLISION", "mint", collision, 1750],
    [24, "THE WHOLE BRAIN", "lilac", brain, 2600]
];
export const scenes = new Map(entries.map(([id, title, hue, art, duration]) =>
    [id, {id, title, color: palette[hue], art, duration}]));

export function paintScene(ctx, scene, progress, chapter) {
    const { id, title, color, art } = scene;
    rect(ctx, 0, 0, W, H, "rgba(10, 22, 44, 0.97)");
    ctx.strokeStyle = "rgba(157, 196, 236, 0.42)";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
    for (const [x, y, dx, dy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
        line(ctx, [[x, y + dy * 8], [x, y], [x + dx * 12, y]], color, 1.15);
    }
    text(ctx, String(id).padStart(2, "0"), 9, 15, color, 9);
    text(ctx, title, 27, 15, "#edf5ff", 9);
    text(ctx, chapter, 126, 33, "#96afcb", 6.5);
    line(ctx, [[9, 22], [W - 9, 22]], "#496486", 0.6);
    ctx.save();
    art(ctx, progress, color);
    ctx.restore();
    line(ctx, [[0, H], [W * progress, H]], color, 1.2);
}
export const sceneSize = {width: W, height: H};
