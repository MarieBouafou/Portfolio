/* ============================================================
   PORTFOLIO - MARIE BOUAFOU  |  script.js

   SOMMAIRE
     1. Message de contrôle
     2. Animation « réseau de données » (fond de l'accueil)
          2.1  Initialisation et variables
          2.2  Création des points
          2.3  Adaptation à la taille de l'écran
          2.4  Dessin et animation
          2.5  Lancement
    3.Caroussel
============================================================ */


/* ============================================================
   1. MESSAGE DE CONTRÔLE
   Visible dans la console du navigateur (F12) : confirme que
   le fichier script.js est bien chargé.
============================================================ */

console.log("Portfolio chargé !");


/* ============================================================
   2. ANIMATION « RÉSEAU DE DONNÉES »
   Des points bleus se déplacent lentement sur le fond de
   l'accueil et se relient par des lignes quand ils sont proches.
   Le code est entouré de (function () { ... })(); pour que ses
   variables restent privées et n'entrent pas en conflit avec
   d'autres scripts.
============================================================ */

(function () {

    /* ---------- 2.1 Initialisation et variables ---------- */

    // Le <canvas id="network"> est dans la section Accueil du HTML
    const canvas = document.getElementById("network");
    if (!canvas) return;   // si le canvas n'existe pas, on arrête là

    // Conteneur du canvas (.hero-wrapper) : on adapte la taille du dessin au sien
    const wrapper = canvas.parentElement;

    // Outil de dessin 2D
    const ctx = canvas.getContext("2d");

    // Vrai si le visiteur a désactivé les animations dans son système :
    // dans ce cas, le réseau est dessiné une seule fois, sans mouvement
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;     // largeur du conteneur (en pixels)
    let height = 0;    // hauteur du conteneur (en pixels)
    let points = [];   // liste des points du réseau


    /* ---------- 2.2 Création des points ---------- */

    // Crée les points avec une position et une vitesse aléatoires
    function createPoints() {
        const count = width < 700 ? 22 : 45;   // moins de points sur mobile
        points = Array.from({ length: count }, () => ({
            x: Math.random() * width,           // position horizontale
            y: Math.random() * height,          // position verticale
            vx: (Math.random() - 0.5) * 0.35,   // vitesse horizontale (lente)
            vy: (Math.random() - 0.5) * 0.35    // vitesse verticale (lente)
        }));
    }


    /* ---------- 2.3 Adaptation à la taille de l'écran ---------- */

    // Appelée au chargement puis à chaque changement de taille du conteneur
    function resize() {
        const rect = wrapper.getBoundingClientRect();
        const ratio = window.devicePixelRatio || 1;   // netteté sur écrans haute définition
        const widthChanged = Math.round(rect.width) !== Math.round(width);

        width = rect.width;
        height = rect.height;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        // On recrée les points seulement si la largeur a changé
        // (ou s'il n'y en a pas encore)
        if (widthChanged || points.length === 0) createPoints();

        // Sans animation, il faut redessiner à la main après chaque redimensionnement
        if (reduceMotion) draw();
    }


    /* ---------- 2.4 Dessin et animation ---------- */

    // Dessine une image du réseau, puis programme la suivante
    function draw() {
        ctx.clearRect(0, 0, width, height);   // efface l'image précédente

        for (let i = 0; i < points.length; i++) {
            const p = points[i];

            // Déplacement du point (sauf si les animations sont désactivées)
            if (!reduceMotion) {
                p.x += p.vx;
                p.y += p.vy;

                // Rebond sur les bords
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;
            }

            // Lignes entre points proches (moins de 120 px)
            // Plus les points sont proches, plus la ligne est visible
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

            // Le point lui-même (cercle bleu semi-transparent)
            ctx.fillStyle = "rgba(37, 99, 235, 0.38)";
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Boucle d'animation : redessine à la prochaine image de l'écran
        if (!reduceMotion) requestAnimationFrame(draw);
    }


    /* ---------- 2.5 Lancement ---------- */

    // Surveille la taille du conteneur et appelle resize() quand elle change
    new ResizeObserver(resize).observe(wrapper);

    // Premier ajustement, puis démarrage de l'animation
    resize();
    if (!reduceMotion) draw();

})();
/* ============================================================
   3. CARROUSEL DU CV
   Fait défiler les images d'aperçu du CV : automatiquement
   toutes les 4 secondes, avec flèches, points et balayage
   tactile. Le défilement s'arrête au survol de la souris.
============================================================ */

(function () {

    const carousel = document.querySelector(".cv-carousel");
    if (!carousel) return;

    const track = carousel.querySelector(".carousel-track");
    const slides = carousel.querySelectorAll(".carousel-slide");
    const prevBtn = carousel.querySelector(".carousel-prev");
    const nextBtn = carousel.querySelector(".carousel-next");
    const dotsBox = carousel.querySelector(".carousel-dots");

    // Pas de défilement automatique si le visiteur a désactivé les animations
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let index = 0;     // numéro de l'image affichée
    let timer = null;  // minuteur du défilement automatique

    // Création d'un point par image
    slides.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", `Aller à l'image ${i + 1}`);
        dot.addEventListener("click", () => { goTo(i); restart(); });
        dotsBox.appendChild(dot);
    });
    const dots = dotsBox.querySelectorAll(".carousel-dot");

    // Affiche l'image numéro i (revient au début après la dernière)
    function goTo(i) {
        index = (i + slides.length) % slides.length;
        track.style.transform = `translateX(-${index * 100}%)`;
        dots.forEach((dot, n) => dot.classList.toggle("active", n === index));
    }

    // Défilement automatique
    function start() {
        if (reduceMotion || slides.length < 2) return;
        stop();
        timer = setInterval(() => goTo(index + 1), 4000);
    }

    function stop() {
        clearInterval(timer);
    }

    function restart() {
        stop();
        start();
    }

    // Flèches
    prevBtn.addEventListener("click", () => { goTo(index - 1); restart(); });
    nextBtn.addEventListener("click", () => { goTo(index + 1); restart(); });

    // Pause au survol et quand un bouton a le focus (clavier)
    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", start);

    // Balayage tactile (téléphone)
    let touchX = 0;
    carousel.addEventListener("touchstart", (e) => {
        touchX = e.changedTouches[0].clientX;
    }, { passive: true });

    carousel.addEventListener("touchend", (e) => {
        const diff = e.changedTouches[0].clientX - touchX;
        if (Math.abs(diff) > 40) {
            goTo(diff < 0 ? index + 1 : index - 1);
            restart();
        }
    });

    goTo(0);
    start();

})();