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