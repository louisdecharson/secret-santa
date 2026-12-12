// Pixel-art background: Christmas tree + falling snow on a fixed canvas.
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

    const COLORS = {
        w: '#ffffff', // snow
        g: '#2e8b3a', // light green
        G: '#1c5e26', // dark green
        b: '#5d3a1a' // trunk
    };
    // darker palette for the back row, so front trees read as "in front"
    const COLORS_BACK = {
        w: '#d9e8dd',
        g: '#1c5e26',
        G: '#144a1c',
        b: '#3f2812'
    };

    // Generate one pixel-art fir tree (relative to its base center).
    // Snow sits on the apex and on the tips of each branch layer.
    const makeFir = (rows, px, palette) => {
        const pixels = [];
        const maxHalf = Math.max(2, Math.floor(rows / 2.2));
        for (let r = 0; r < rows; r++) {
            const half = Math.round((r / Math.max(1, rows - 1)) * maxHalf);
            const layerTop = r % 2 === 0;
            for (let dx = -half; dx <= half; dx++) {
                let ch;
                if (r === 0) {
                    ch = 'w'; // snowy apex
                } else if (layerTop && half > 0 && Math.abs(dx) >= half) {
                    ch = 'w'; // snow on branch tips
                } else {
                    ch = (dx + r) % 3 === 0 ? 'G' : 'g'; // foliage texture
                    if (Math.random() < 0.06) ch = 'w'; // stray snow specks
                }
                pixels.push({ x: dx * px, y: r * px, c: palette[ch] });
            }
        }
        // trunk
        for (let t = 0; t < 2; t++) {
            pixels.push({ x: 0, y: (rows + t) * px, c: palette.b });
        }
        return pixels;
    };

    // A forest of firs along the bottom: a darker back row partially
    // covered by a front row, so trees overlap and feel layered.
    let backRow = [];
    let frontRow = [];
    let pxSize = 6;
    const buildForest = () => {
        // pixel size scales with viewport so trees stay proportional
        const px = Math.max(6, Math.min(14, Math.floor(w / 90)));
        pxSize = px;
        const addTrees = (count, baseY, palette, minRows, maxRows) => {
            const trees = [];
            const spacing = w / count;
            for (let i = 0; i < count; i++) {
                const rows =
                    minRows + Math.floor(Math.random() * (maxRows - minRows));
                const x = Math.round(
                    (i + 0.5) * spacing +
                        (Math.random() - 0.5) * spacing * 0.6
                );
                const treeHeight = (rows + 2) * px;
                trees.push({
                    x: Math.max(px, Math.min(w - px, x)),
                    y: baseY - treeHeight,
                    pixels: makeFir(rows, px, palette)
                });
            }
            return trees;
        };
        // back row: more, smaller, darker trees sitting slightly higher
        backRow = addTrees(
            Math.max(8, Math.min(26, Math.floor(w / 70))),
            h - px,
            COLORS_BACK,
            8,
            14
        );
        // front row: fewer, bigger trees at the very bottom
        frontRow = addTrees(
            Math.max(5, Math.min(14, Math.floor(w / 120))),
            h,
            COLORS,
            12,
            20
        );
    };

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
        buildForest();
    };

    const draw = () => {
        ctx.clearRect(0, 0, w, h);
        // forest of firs: back row first so front trees overlap it
        for (const row of [backRow, frontRow]) {
            for (const tree of row) {
                for (const p of tree.pixels) {
                    ctx.fillStyle = p.c;
                    ctx.fillRect(tree.x + p.x, tree.y + p.y, pxSize, pxSize);
                }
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

    resize();
    makeFlakes();
    draw();
    if (!reducedMotion) requestAnimationFrame(tick);
})();
