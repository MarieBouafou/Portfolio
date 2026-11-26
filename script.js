console.log("Portfolio chargé !");
/* ANIMATION RÉSEAU DE DONNÉES */

(function () {
    const canvas = document.getElementById("network");
    if (!canvas) return;

    const wrapper = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let points = [];

    function createPoints() {
        const count = width < 700 ? 22 : 45;   // moins de points sur mobile
        points = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35
        }));
    }

    function resize() {
        const rect = wrapper.getBoundingClientRect();
        const ratio = window.devicePixelRatio || 1;
        const widthChanged = Math.round(rect.width) !== Math.round(width);

        width = rect.width;
        height = rect.height;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        if (widthChanged || points.length === 0) createPoints();
        if (reduceMotion) draw();
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < points.length; i++) {
            const p = points[i];

            if (!reduceMotion) {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;
            }

            // lignes entre points proches
            for (let j = i + 1; j < points.length; j++) {
                const q = points[j];
                const dist = Math.hypot(p.x - q.x, p.y - q.y);
                if (dist < 120) {
                    ctx.strokeStyle = `rgba(37, 99, 235, ${0.22 * (1 - dist / 120)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.stroke();
                }
            }


            // le point
            ctx.fillStyle = "rgba(37, 99, 235, 0.38)";
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
            ctx.fill();
        }

        if (!reduceMotion) requestAnimationFrame(draw);
    }


    new ResizeObserver(resize).observe(wrapper);
    resize();
    if (!reduceMotion) draw();
})();
