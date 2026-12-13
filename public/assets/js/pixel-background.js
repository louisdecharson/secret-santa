// Pixel-art background: theme-dependent scenery + falling snow.
// Themes: default (fir forest), north-pole (igloo + snow drifts),
// le-palace (disco mirror ball), chalet (snowy cabin).
(() => {
    // Use the canvas already present in the page markup (kept stable across
    // React hydration on the /join screen); create one only as a fallback.
    const canvas =
        document.getElementById('snow-canvas') ||
        (() => {
            const c = document.createElement('canvas');
            c.id = 'snow-canvas';
            document.body.prepend(c);
            return c;
        })();
    const ctx = canvas.getContext('2d');

    let w = 0;
    let h = 0;
    let pxSize = 6;

    const currentTheme = () => {
        const urlTheme = new URLSearchParams(window.location.search).get(
            'theme'
        );
        return (
            urlTheme ||
            document.documentElement.getAttribute('data-theme') ||
            'default'
        );
    };

    // ---------- shared helpers ----------
    // one pixel-art fir (relative to base center), snow on apex & branch tips
    const COLORS_FIR = {
        w: '#ffffff',
        g: '#2e8b3a',
        G: '#1c5e26',
        b: '#5d3a1a'
    };
    const COLORS_FIR_BACK = { w: '#d9e8dd', g: '#1c5e26', G: '#144a1c', b: '#3f2812' };
    const makeFir = (rows, px, palette) => {
        const pixels = [];
        const maxHalf = Math.max(2, Math.floor(rows / 2.2));
        for (let r = 0; r < rows; r++) {
            const half = Math.round((r / Math.max(1, rows - 1)) * maxHalf);
            const layerTop = r % 2 === 0;
            for (let dx = -half; dx <= half; dx++) {
                let ch;
                if (r === 0) ch = 'w';
                else if (layerTop && half > 0 && Math.abs(dx) >= half) ch = 'w';
                else {
                    ch = (dx + r) % 3 === 0 ? 'G' : 'g';
                    if (Math.random() < 0.06) ch = 'w';
                }
                pixels.push({ x: dx * px, y: r * px, c: palette[ch] });
            }
        }
        for (let t = 0; t < 2; t++) {
            pixels.push({ x: 0, y: (rows + t) * px, c: palette.b });
        }
        return pixels;
    };

    // ---------- theme sceneries (each returns {x, y, pixels}) ----------
    const sceneryDefault = () => {
        const px = pxSize;
        const addTrees = (count, baseY, palette, minRows, maxRows) => {
            const trees = [];
            const spacing = w / count;
            for (let i = 0; i < count; i++) {
                const rows =
                    minRows + Math.floor(Math.random() * (maxRows - minRows));
                const x = Math.round(
                    (i + 0.5) * spacing + (Math.random() - 0.5) * spacing * 0.6
                );
                trees.push({
                    x: Math.max(px, Math.min(w - px, x)),
                    y: baseY - (rows + 2) * px,
                    pixels: makeFir(rows, px, palette)
                });
            }
            return trees;
        };
        return [
            ...addTrees(Math.max(8, Math.min(26, Math.floor(w / 70))), h - px, COLORS_FIR_BACK, 8, 14),
            ...addTrees(Math.max(5, Math.min(14, Math.floor(w / 120))), h, COLORS_FIR, 12, 20)
        ];
    };

    const sceneryNorthPole = () => {
        const px = pxSize;
        const items = [];
        // snow drifts along the bottom
        for (let x = 0; x < w; x += px * 2) {
            const y = h - px * 2 - Math.round(Math.sin(x / 90) * px);
            for (let dy = 0; dy < 3; dy++) {
                items.push({ x, y: y + dy * px, pixels: [{ x: 0, y: 0, c: '#ffffff' }] });
            }
        }
        // pixel igloo on the right
        const dome = [];
        const R = 5; // radius in pixels
        for (let ry = -R; ry <= 0; ry++) {
            const half = Math.round(Math.sqrt(R * R - ry * ry));
            for (let dx = -half; dx <= half; dx++) {
                const edge = Math.abs(dx) === half || ry === 0;
                dome.push({
                    x: dx * px,
                    y: (ry + R) * px,
                    c: edge ? '#cfe4f5' : '#ffffff'
                });
            }
        }
        // entrance arch
        for (let ry = 0; ry < 3; ry++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (ry === 2 && dx === 0) continue;
                dome.push({ x: dx * px, y: (R + ry) * px, c: '#0f1e3d' });
            }
        }
        items.push({
            x: w - (R + 2) * px - 20,
            y: h - (R + 3) * px,
            pixels: dome
        });
        return items;
    };

    const sceneryLePalace = () => {
        const px = pxSize;
        const items = [];
        // disco ball hanging in the top-right corner (clear of the EN/FR menu)
        const R = 5;
        const cx = w - (R + 3) * px;
        const cy = 7 * px; // ball center below the cord
        const facets = ['#e8e8f0', '#ffd23f', '#ff4fa3', '#7ec8ff', '#c9a8e8'];
        const ball = [];
        for (let ry = -R; ry <= R; ry++) {
            const half = Math.round(Math.sqrt(R * R - ry * ry));
            for (let dx = -half; dx <= half; dx++) {
                ball.push({
                    x: cx + dx * px,
                    y: cy + ry * px,
                    c: facets[(dx + ry + 40) % facets.length],
                    twinkle: Math.random() < 0.25
                });
            }
        }
        items.push({ x: 0, y: 0, pixels: ball });
        // cord
        items.push({
            x: 0,
            y: 0,
            pixels: Array.from({ length: 7 }, (_, i) => ({
                x: cx,
                y: i * px,
                c: '#d9d9e3'
            }))
        });
        // light rays fanning out under the ball
        const rays = [];
        for (let i = 0; i < 7; i++) {
            const angle = Math.PI * (0.25 + (0.5 * i) / 6); // fan downward
            const len = 6 + Math.floor(Math.random() * 10);
            for (let step = 2; step < len; step++) {
                rays.push({
                    x: cx + Math.round(Math.cos(angle) * step * px),
                    y: cy + Math.round(Math.sin(angle) * step * px),
                    c: facets[i % facets.length],
                    twinkle: true
                });
            }
        }
        items.push({ x: 0, y: 0, pixels: rays });
        // sparkles on the floor
        for (let i = 0; i < 24; i++) {
            items.push({
                x: Math.random() * w,
                y: h - 8 - Math.random() * (h * 0.25),
                pixels: [
                    {
                        x: 0,
                        y: 0,
                        c: facets[Math.floor(Math.random() * facets.length)],
                        twinkle: true
                    }
                ]
            });
        }
        return items;
    };

    const sceneryChalet = () => {
        const px = Math.min(pxSize * 2, 22); // chalet drawn bigger than the rest
        const items = [];
        const bw = 14; // cabin width in pixels
        const bh = 8; // cabin body height
        const roofH = 4;
        const x0 = Math.round(w * 0.65);
        const y0 = h - (bh + roofH) * px;
        const body = [];
        // snowy roof (triangle above the body)
        for (let r = 0; r < roofH; r++) {
            const half = bw / 2 + 1 - r;
            for (let dx = -Math.round(half); dx <= Math.round(half); dx++) {
                body.push({
                    x: (bw / 2 + dx) * px,
                    y: (roofH - 1 - r) * px,
                    c: '#ffffff'
                });
            }
        }
        // walls
        for (let ry = 0; ry < bh; ry++) {
            for (let dx = 0; dx < bw; dx++) {
                body.push({
                    x: dx * px,
                    y: (roofH + ry) * px,
                    c: (dx + ry) % 4 === 0 ? '#5d3a1a' : '#7a4a21'
                });
            }
        }
        // lit window + door
        for (let dy = 0; dy < 2; dy++)
            for (let dx = 0; dx < 2; dx++)
                body.push({ x: (3 + dx) * px, y: (roofH + 2 + dy) * px, c: '#ffd23f' });
        for (let dy = 0; dy < 4; dy++)
            for (let dx = 0; dx < 2; dx++)
                body.push({ x: (bw - 4 + dx) * px, y: (roofH + 4 + dy) * px, c: '#3a2312' });
        items.push({ x: x0, y: y0, pixels: body, size: px });
        // chimney + smoke
        const chimney = [];
        for (let dy = 0; dy < 3; dy++)
            chimney.push({ x: (bw - 3) * px, y: dy * px - 2 * px, c: '#8a8a8a' });
        items.push({ x: x0, y: y0, pixels: chimney, size: px });
        for (let i = 0; i < 4; i++) {
            items.push({
                x: x0 + (bw - 3) * px,
                y: y0 - (3 + i) * px,
                pixels: [{ x: (i % 2) * px, y: 0, c: 'rgba(255,255,255,0.7)', twinkle: true }],
                size: px
            });
        }
        return items;
    };

    const SCENERY_BUILDERS = {
        default: sceneryDefault,
        'north-pole': sceneryNorthPole,
        'le-palace': sceneryLePalace,
        chalet: sceneryChalet
    };

    let scenery = [];
    const buildScenery = () => {
        pxSize = Math.max(6, Math.min(14, Math.floor(w / 90)));
        const builder = SCENERY_BUILDERS[currentTheme()] || sceneryDefault;
        scenery = builder();
    };

    // ---------- falling snow ----------
    let flakes = [];
    const spawnFlake = (anywhere) => ({
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -8,
        s: 2 + Math.floor(Math.random() * 4),
        v: 0.4 + Math.random() * 1.3,
        d: Math.random() * Math.PI * 2
    });
    const makeFlakes = () => {
        const count = Math.min(220, Math.floor((w * h) / 8000));
        flakes = Array.from({ length: count }, () => spawnFlake(true));
    };

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildScenery();
    };

    const draw = () => {
        ctx.clearRect(0, 0, w, h);
        for (const item of scenery) {
            const size = item.size || pxSize;
            for (const p of item.pixels) {
                if (p.twinkle && Math.random() < 0.5) continue; // twinkle
                ctx.fillStyle = p.c;
                ctx.fillRect(item.x + p.x, item.y + p.y, size, size);
            }
        }
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
        ctx.shadowBlur = 2;
        ctx.fillStyle = '#ffffff';
        for (const f of flakes) {
            ctx.fillRect(f.x, f.y, f.s, f.s);
        }
        ctx.restore();
    };

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    const tick = () => {
        for (const f of flakes) {
            f.y += f.v;
            f.x += Math.sin((f.d += 0.02)) * 0.4;
            if (f.y > h + 8) Object.assign(f, spawnFlake(false));
        }
        draw();
        if (!reducedMotion) requestAnimationFrame(tick);
    };

    window.addEventListener('resize', () => {
        resize();
        makeFlakes();
        if (reducedMotion) draw();
    });
    // rebuild scenery when the theme changes (santa record / theme picker)
    new MutationObserver(() => {
        buildScenery();
        if (reducedMotion) draw();
    }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });

    resize();
    makeFlakes();
    draw();
    if (!reducedMotion) requestAnimationFrame(tick);
})();
