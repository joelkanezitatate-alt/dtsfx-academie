const ACADEMIE_WHATSAPP = "243972742907";
const ACADEMIE_GMAIL = "taiteshabani@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("inscriptionForm");
  const btnWhatsapp = document.getElementById("btnWhatsapp");
  const btnGmail = document.getElementById("btnGmail");

  function getChamp(id, fallbackSelector) {
    return document.getElementById(id) || (fallbackSelector ? document.querySelector(fallbackSelector) : null);
  }

  function lireValeur(id, fallbackSelector) {
    const el = getChamp(id, fallbackSelector);
    if (!el) return "";
    return typeof el.value === "string" ? el.value.trim() : "";
  }

  function recupererDonnees() {
    const nom = lireValeur("nom", 'input[name="nom"]');
    const telephone = lireValeur("telephone", 'input[type="tel"]');
    const email = lireValeur("email", 'input[type="email"]');
    const formule = lireValeur("formule", "select");
    const objectifRaw = lireValeur("objectif", "textarea");
    const objectif = objectifRaw || "Non précisé";

    if (!nom || !telephone || !email || !formule) {
      alert("Veuillez remplir tous les champs obligatoires (*).");
      return null;
    }

    if (!email.includes("@") || !email.includes(".")) {
      alert("Veuillez saisir une adresse e-mail valide.");
      return null;
    }

    return { nom, telephone, email, formule, objectif };
  }

  function construireMessage(data) {
    return [
      "INSCRIPTION - DTS.FX ACADÉMIE",
      "-----------------------------",
      "Candidat : " + (data.nom || ""),
      "WhatsApp : " + (data.telephone || ""),
      "E-mail : " + (data.email || ""),
      "Formule : " + (data.formule || ""),
      "Objectifs : " + (data.objectif || "Non précisé"),
      "-----------------------------"
    ].join("\n");
  }

  function ouvrirLien(url) {
    const nouvelleFenetre = window.open(url, "_blank", "noopener,noreferrer");
    if (!nouvelleFenetre) {
      window.location.href = url;
    }
  }

  if (btnWhatsapp) {
    btnWhatsapp.addEventListener("click", (e) => {
      e.preventDefault();
      const data = recupererDonnees();
      if (!data) return;

      const message = construireMessage(data);
      const url = "https://wa.me/" + ACADEMIE_WHATSAPP + "?text=" + encodeURIComponent(message);
      ouvrirLien(url);
    });
  }

  if (btnGmail) {
    btnGmail.addEventListener("click", (e) => {
      e.preventDefault();
      const data = recupererDonnees();
      if (!data) return;

      const message = construireMessage(data);
      const sujet = "Inscription Dts.fx Académie - " + data.nom;
      const url =
        "https://mail.google.com/mail/?view=cm&fs=1" +
        "&to=" + encodeURIComponent(ACADEMIE_GMAIL) +
        "&su=" + encodeURIComponent(sujet) +
        "&body=" + encodeURIComponent(message);
      ouvrirLien(url);
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
    });
  }
});

// =========================================
// FLUX DE POINTS / CONSTELLATION DORÉE
// =========================================
(function () {
    const canvas = document.getElementById("dts-constellation-bg");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    let width = 0;
    let height = 0;
    let points = [];

    const config = {
        count: 55,          // Nombre de points (léger et fluide)
        maxDistance: 135,   // Distance max pour tracer une ligne entre deux points
        speed: 0.45         // Vitesse de déplacement lent
    };

    function resizeCanvas() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        config.count = width < 768 ? 28 : 55;
        initPoints();
    }

    function initPoints() {
        points = [];
        for (let i = 0; i < config.count; i++) {
            const isGold = i % 3 !== 0; // Deux tiers dorés, un tiers bleu clair
            points.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * config.speed * 2,
                vy: (Math.random() - 0.5) * config.speed * 2,
                radius: Math.random() * 2.2 + 1.4,
                color: isGold ? "212, 175, 55" : "96, 165, 250",
                alpha: Math.random() * 0.45 + 0.35
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // 1. Tracer les fines lignes entre points proches
        for (let i = 0; i < points.length; i++) {
            for (let j = i + 1; j < points.length; j++) {
                const dx = points[i].x - points[j].x;
                const dy = points[i].y - points[j].y;
                const dist = Math.hypot(dx, dy);

                if (dist < config.maxDistance) {
                    const opacity = (1 - dist / config.maxDistance) * 0.24;
                    ctx.strokeStyle = `rgba(212, 175, 55, ${opacity.toFixed(3)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(points[i].x, points[i].y);
                    ctx.lineTo(points[j].x, points[j].y);
                    ctx.stroke();
                }
            }
        }

        // 2. Dessiner et déplacer chaque point
        for (let i = 0; i < points.length; i++) {
            const p = points[i];

            p.x += p.vx;
            p.y += p.vy;

            // Rebond doux sur les bords de l'écran
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    draw();
})();