import { enregistrerCandidature } from "./firebase-services.js";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("inscriptionForm");
  const btnWhatsapp = document.getElementById("btnWhatsapp");
  const btnGmail = document.getElementById("btnGmail");

  if (!form) return;

  const ACADEMIE_WHATSAPP = "243972742907";
  const ACADEMIE_GMAIL = "taiteshabani@gmail.com";

  function recupererDonnees() {
    const nom = document.getElementById("nom").value.trim();
    const telephone = document.getElementById("telephone").value.trim();
    const email = document.getElementById("email").value.trim();
    const formule = document.getElementById("formule").value;
    const niveau = document.getElementById("niveau-trading").value;
    const objectif = document.getElementById("objectif").value.trim();

    if (!nom || !telephone || !email || !formule || !niveau) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return null;
    }

    return { nom, telephone, email, formule, niveau, objectif };
  }

  async function traiterCandidature() {
    const data = recupererDonnees();
    if (!data) return null;

    try {
      await enregistrerCandidature(data);
      return data;
    } catch (erreur) {
      console.error("Erreur Firebase :", erreur);
      alert("Impossible d'enregistrer votre candidature. Vérifiez votre connexion et réessayez.");
      return null;
    }
  }

  async function envoyerWhatsApp() {
    const data = await traiterCandidature();
    if (!data) return;

    const message =
      "Bonjour DTS FX Académie,\n\n" +
      "Je souhaite soumettre ma candidature.\n\n" +
      "Nom : " + data.nom + "\n" +
      "Téléphone : " + data.telephone + "\n" +
      "Email : " + data.email + "\n" +
      "Formule : " + data.formule + "\n" +
      "Niveau : " + data.niveau + "\n" +
      "Objectif : " + (data.objectif || "Non précisé");

    const url =
      "https://wa.me/" +
      ACADEMIE_WHATSAPP +
      "?text=" +
      encodeURIComponent(message);

    window.open(url, "_blank");
  }

  async function envoyerGmail() {
    const data = await traiterCandidature();
    if (!data) return;

    const sujet = encodeURIComponent("Candidature DTS FX Académie");

    const message =
      "Bonjour DTS FX Académie,\n\n" +
      "Je souhaite soumettre ma candidature.\n\n" +
      "Nom : " + data.nom + "\n" +
      "Téléphone : " + data.telephone + "\n" +
      "Email : " + data.email + "\n" +
      "Formule : " + data.formule + "\n" +
      "Niveau : " + data.niveau + "\n" +
      "Objectif : " + (data.objectif || "Non précisé");

    const corps = encodeURIComponent(message);

    const url =
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      ACADEMIE_GMAIL +
      "&su=" +
      sujet +
      "&body=" +
      corps;

    window.open(url, "_blank");
  }

  if (btnWhatsapp) {
    btnWhatsapp.addEventListener("click", envoyerWhatsApp);
  }

  if (btnGmail) {
    btnGmail.addEventListener("click", envoyerGmail);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
  });
});