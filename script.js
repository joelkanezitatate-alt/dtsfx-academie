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
    const niveauEl = document.getElementById("niveau-trading");
    const niveau = niveauEl && niveauEl.value ? niveauEl.value : "Non précisé";
    const objectifRaw = lireValeur("objectif", "textarea");
    const objectif = objectifRaw || "Non précisé";

    if (!nom || !telephone || !email || !formule) {
      alert("Veuillez remplir tous les champs obligatoires (*).");
      return null;
    }
    
    const niveauSelect = document.getElementById("niveau-trading");
    const niveauTrading = niveauSelect ? niveauSelect.value.trim() : "";

    if (!niveauTrading || niveauTrading === "Non précisé") {
        alert("Veuillez sélectionner votre niveau de trading avant d'envoyer.");
        document.getElementById("niveau-trading")?.focus();
       return;
    }
    
    if (!email.includes("@") || !email.includes(".")) {
      alert("Veuillez saisir une adresse e-mail valide.");
      return null;
    }

    return { nom, telephone, email, formule, objectif, niveau };
  }

  function construireMessage(data) {
    return [
      "INSCRIPTION - DTS.FX ACADÉMIE",
      "-----------------------------",
      "Candidat : " + (data.nom || ""),
      "WhatsApp : " + (data.telephone || ""),
      "E-mail : " + (data.email || ""),
      "Formule : " + (data.formule || ""),
      "Niveau : " + (data.niveau || "Non précisé"),
      "Objectifs : " + (data.objectif || "Non précisé"),
      "-----------------------------"
    ].join("\n");
  }

  (function () {
    let enAttenteRetourWhatsApp = false;
    let donneesCandidat = { nom: "", niveau: "" };

    window.preparerConfirmationApresWhatsApp = function (nom, niveau) {
        donneesCandidat = {
            nom: nom ? nom.trim() : "",
            niveau: niveau ? niveau.trim() : ""
        };
        enAttenteRetourWhatsApp = true;
    };

    function afficherConfirmationAuRetour() {
        if (!enAttenteRetourWhatsApp) return;

        const box = document.getElementById("dts-form-confirmation");
        const textEl = document.getElementById("dts-confirmation-text");
        if (!box || !textEl) return;

        const nomTxt = donneesCandidat.nom
            ? `<strong>${donneesCandidat.nom}</strong>, votre`
            : "Votre";
        const niveauTxt = donneesCandidat.niveau
            ? ` (niveau : <strong>${donneesCandidat.niveau}</strong>)`
            : "";

        textEl.innerHTML = `${nomTxt} demande d'inscription${niveauTxt} a bien été transférée vers WhatsApp. Si vous avez validé l'envoi dans l'application, notre équipe vous confirmera votre inscription sous peu.`;

        box.hidden = false;
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });

        enAttenteRetourWhatsApp = false;
    }

    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") {
            afficherConfirmationAuRetour();
        }
    });

    window.addEventListener("focus", afficherConfirmationAuRetour);
})();

function ouvrirLien(url) {
    if (url.includes("wa.me") || url.includes("whatsapp.com")) {
        const nomInput = document.querySelector('#inscription-form input[name="nom"], #nom, input[type="text"]');
        const niveauSelect = document.getElementById("niveau-trading");

        const nom = nomInput ? nomInput.value.trim() : "";
        const niveau = niveauSelect ? niveauSelect.value : "";

        if (typeof window.preparerConfirmationApresWhatsApp === "function") {
            window.preparerConfirmationApresWhatsApp(nom, niveau);
        }
    }

    const nouvelleFenetre = window.open(url, "_blank", "noopener,noreferrer");
    if (!nouvelleFenetre) {
        window.location.href = url;
    }
}

  if (btnWhatsapp && !form?.hasAttribute("data-firebase")) {
    btnWhatsapp.addEventListener("click", (e) => {
      e.preventDefault();
      const data = recupererDonnees();
      if (!data) return;

      const message = construireMessage(data);
      const url = "https://wa.me/" + ACADEMIE_WHATSAPP + "?text=" + encodeURIComponent(message);
      ouvrirLien(url);
    });
  }

  if (btnGmail && !form?.hasAttribute("data-firebase")) {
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

// =========================================
// COMPTE À REBOURS RENTRÉE 10 JANVIER 2027
// =========================================
(function () {
    const countdownContainer = document.getElementById("dts-countdown");
    if (!countdownContainer) return;

    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minutesEl = document.getElementById("cd-minutes");
    const secondsEl = document.getElementById("cd-seconds");

    // Date cible : 10 janvier 2027 à 00:00:00 (heure locale)
    const targetDate = new Date("2027-01-10T00:00:00").getTime();

    function pad(num) {
        return String(num).padStart(2, "0");
    }

    function updateCountdown() {
        const now = Date.now();
        const diff = targetDate - now;

        if (diff <= 0) {
            countdownContainer.innerHTML = "<p style='grid-column: 1 / -1; color: #d4af37; font-weight: 600; margin: 0;'>La session de janvier a débuté !</p>";
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        daysEl.textContent = pad(days);
        hoursEl.textContent = pad(hours);
        minutesEl.textContent = pad(minutes);
        secondsEl.textContent = pad(seconds);
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
})();

// =========================================
// CONFIRMATION WHATSAPP : VERSION ROBUSTE (SESSIONSTORAGE)
// =========================================
(function () {
    const CLE_ATTENTE = "dts_whatsapp_attente_retour";
    const CLE_INFOS = "dts_whatsapp_infos_candidat";

    function estLienWhatsApp(valeur) {
        if (!valeur) return false;
        const texte = String(valeur).toLowerCase();
        return texte.includes("wa.me") || texte.includes("whatsapp.com") || texte.includes("whatsapp");
    }

    function armerConfirmation() {
        const nomInput = document.querySelector('#inscription-form input[name="nom"], #nom, input[type="text"]');
        const niveauSelect = document.getElementById("niveau-trading");

        const infos = {
            nom: nomInput ? nomInput.value.trim() : "",
            niveau: niveauSelect ? niveauSelect.value.trim() : ""
        };

        try {
            sessionStorage.setItem(CLE_ATTENTE, "1");
            sessionStorage.setItem(CLE_INFOS, JSON.stringify(infos));
        } catch (e) {}
    }

    function cacherConfirmation() {
        const box = document.getElementById("dts-form-confirmation");
        if (!box) return;
        box.hidden = true;
        box.classList.remove("is-visible");
        box.style.setProperty("display", "none", "important");
    }

    function afficherConfirmationSiEnAttente() {
        let enAttente = false;
        let infos = { nom: "", niveau: "" };

        try {
            enAttente = sessionStorage.getItem(CLE_ATTENTE) === "1";
            const raw = sessionStorage.getItem(CLE_INFOS);
            if (raw) infos = JSON.parse(raw);
        } catch (e) {}

        if (!enAttente) return;

        const box = document.getElementById("dts-form-confirmation");
        const textEl = document.getElementById("dts-confirmation-text");
        if (!box || !textEl) return;

        const nomTxt = infos.nom
            ? `<strong>${infos.nom}</strong>, votre`
            : "Votre";
        const niveauTxt = infos.niveau
            ? ` (niveau : <strong>${infos.niveau}</strong>)`
            : "";

        textEl.innerHTML = `${nomTxt} demande d'inscription${niveauTxt} a bien été transférée vers WhatsApp. Si vous avez validé l'envoi dans l'application, notre équipe vous confirmera votre inscription sous peu.`;

        box.hidden = false;
        box.classList.add("is-visible");
        box.style.setProperty("display", "flex", "important");
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });

        try {
            sessionStorage.removeItem(CLE_ATTENTE);
        } catch (e) {}
    }

    // Au chargement : on cache sauf si on revient justement d'un clic WhatsApp
    document.addEventListener("DOMContentLoaded", function () {
        cacherConfirmation();
        afficherConfirmationSiEnAttente();
    });

    // Interception window.open
    const ancienWindowOpen = window.open;
    window.open = function (url) {
        if (estLienWhatsApp(url)) {
            armerConfirmation();
        }
        return ancienWindowOpen.apply(this, arguments);
    };

    // Interception clic sur lien ou bouton WhatsApp
    document.addEventListener("click", function (event) {
        const cible = event.target.closest("a, button");
        if (!cible) return;

        const href = cible.getAttribute("href") || "";
        const onclickAttr = cible.getAttribute("onclick") || "";
        const texteBouton = cible.textContent || "";

        if (estLienWhatsApp(href) || estLienWhatsApp(onclickAttr) || estLienWhatsApp(texteBouton)) {
            armerConfirmation();
        }
    }, true);

    // Quand l'utilisateur revient sur l'onglet
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") {
            setTimeout(afficherConfirmationSiEnAttente, 200);
        }
    });

    window.addEventListener("focus", function () {
        setTimeout(afficherConfirmationSiEnAttente, 200);
    });
})();