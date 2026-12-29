
// =========================================
// CONFIGURATION DTS FX ACADEMIE
// =========================================

const ACADEMIE_WHATSAPP = "243972742907";
const ACADEMIE_GMAIL = "dtsfx.academie@gmail.com";

// =========================================
// GESTION DU FORMULAIRE D'INSCRIPTION
// =========================================

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("inscriptionForm");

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

    if (
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        return;
    }

    let width = 0;
    let height = 0;
    let points = [];

    const config = {
        count: 55,
        maxDistance: 135,
        speed: 0.45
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
            const isGold = i % 3 !== 0;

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

        for (let i = 0; i < points.length; i++) {
            for (let j = i + 1; j < points.length; j++) {
                const dx = points[i].x - points[j].x;
                const dy = points[i].y - points[j].y;
                const dist = Math.hypot(dx, dy);

                if (dist < config.maxDistance) {
                    const opacity =
                        (1 - dist / config.maxDistance) * 0.24;

                    ctx.strokeStyle =
                        `rgba(212, 175, 55, ${opacity.toFixed(3)})`;

                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(points[i].x, points[i].y);
                    ctx.lineTo(points[j].x, points[j].y);
                    ctx.stroke();
                }
            }
        }

        for (let i = 0; i < points.length; i++) {
            const p = points[i];

            p.x += p.vx;
            p.y += p.vy;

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

    const targetDate = new Date("2027-01-10T00:00:00").getTime();

    function pad(num) {
        return String(num).padStart(2, "0");
    }

    function updateCountdown() {
        const now = Date.now();
        const diff = targetDate - now;

        if (diff <= 0) {
            countdownContainer.innerHTML =
                "<p style='grid-column: 1 / -1; color: #d4af37; font-weight: 600; margin: 0;'>La session de janvier a débuté !</p>";

            clearInterval(countdownInterval);
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        if (daysEl) daysEl.textContent = pad(days);
        if (hoursEl) hoursEl.textContent = pad(hours);
        if (minutesEl) minutesEl.textContent = pad(minutes);
        if (secondsEl) secondsEl.textContent = pad(seconds);
    }

    updateCountdown();

    const countdownInterval = setInterval(updateCountdown, 1000);
})();

// =========================================
// CONFIRMATION WHATSAPP : SESSIONSTORAGE
// =========================================

(function () {
    const CLE_ATTENTE = "dts_whatsapp_attente_retour";
    const CLE_INFOS = "dts_whatsapp_infos_candidat";

    // Préparer la confirmation avant la redirection WhatsApp
    window.preparerConfirmationWhatsApp = function () {
        const nomInput = document.getElementById("nom");
        const niveauSelect = document.getElementById("niveau-trading");

        const infos = {
            nom: nomInput ? nomInput.value.trim() : "",
            niveau: niveauSelect ? niveauSelect.value.trim() : ""
        };

        try {
            sessionStorage.setItem(CLE_ATTENTE, "1");
            sessionStorage.setItem(CLE_INFOS, JSON.stringify(infos));
        } catch (erreur) {
            console.error("Erreur SessionStorage :", erreur);
        }
    };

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

            if (raw) {
                infos = JSON.parse(raw);
            }
        } catch (erreur) {
            console.error("Erreur de lecture SessionStorage :", erreur);
        }

        if (!enAttente) return;

        const box = document.getElementById("dts-form-confirmation");
        const textEl = document.getElementById("dts-confirmation-text");

        if (!box || !textEl) return;

        const nom = infos.nom
            ? infos.nom + ", votre "
            : "Votre ";

        const niveau = infos.niveau
            ? " (niveau : " + infos.niveau + ")"
            : "";

        textEl.textContent =
            nom +
            "demande d'inscription" +
            niveau +
            " a été préparée pour WhatsApp. " +
            "Si vous n'avez pas encore envoyé le message, " +
            "veuillez confirmer son envoi dans l'application.";

        box.hidden = false;
        box.classList.add("is-visible");
        box.style.setProperty("display", "flex", "important");

        box.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

        try {
            sessionStorage.removeItem(CLE_ATTENTE);
            sessionStorage.removeItem(CLE_INFOS);
        } catch (erreur) {
            console.error("Erreur de nettoyage SessionStorage :", erreur);
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        cacherConfirmation();
        afficherConfirmationSiEnAttente();
    });

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            setTimeout(afficherConfirmationSiEnAttente, 200);
        }
    });

    window.addEventListener("focus", () => {
        setTimeout(afficherConfirmationSiEnAttente, 200);
    });
})();
