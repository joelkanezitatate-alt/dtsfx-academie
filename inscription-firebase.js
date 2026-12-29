
import { enregistrerCandidature } from "./firebase-services.js";

// =========================================
// CONFIGURATION DTS FX ACADEMIE
// =========================================

const ACADEMIE_WHATSAPP = "243972742907";
const ACADEMIE_GMAIL = "dtsfx.academie@gmail.com";

// =========================================
// INITIALISATION
// =========================================

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("inscriptionForm");
    const btnWhatsapp = document.getElementById("btnWhatsapp");
    const btnGmail = document.getElementById("btnGmail");

    if (!form) return;

    // État de l'enregistrement
    let candidatureEnregistree = null;
    let enregistrementEnCours = null;
    let signatureEnCours = null;
    let actionEnCours = false;

    // =========================================
    // RECUPERATION DES DONNEES
    // =========================================

    function recupererDonnees() {
        // Validation native HTML
        if (!form.reportValidity()) {
            return null;
        }

        const nom = document.getElementById("nom").value.trim();
        const telephone = document.getElementById("telephone").value.trim();
        const email = document.getElementById("email").value.trim();
        const formule = document.getElementById("formule").value;
        const niveau = document.getElementById("niveau-trading").value;
        const objectif = document.getElementById("objectif").value.trim();

        return {
            nom,
            telephone,
            email,
            formule,
            niveau,
            objectif
        };
    }

    // =========================================
    // SIGNATURE DE LA CANDIDATURE
    // =========================================

    function creerSignature(data) {
        return JSON.stringify(data);
    }

    // =========================================
    // ENREGISTREMENT UNIQUE DANS FIREBASE
    // =========================================

    async function enregistrerUneSeuleFois(data) {
        const signature = creerSignature(data);

        // La même candidature existe déjà
        if (
            candidatureEnregistree &&
            candidatureEnregistree.signature === signature
        ) {
            return candidatureEnregistree.id;
        }

        // Un enregistrement identique est déjà en cours
        if (
            enregistrementEnCours &&
            signatureEnCours === signature
        ) {
            return enregistrementEnCours;
        }

        // Attendre un éventuel autre enregistrement
        if (enregistrementEnCours) {
            await enregistrementEnCours;
            return enregistrerUneSeuleFois(data);
        }

        signatureEnCours = signature;

        enregistrementEnCours = enregistrerCandidature(data);

        try {
            const id = await enregistrementEnCours;

            candidatureEnregistree = {
                signature,
                id
            };

            return id;

        } finally {
            enregistrementEnCours = null;
            signatureEnCours = null;
        }
    }

    // =========================================
    // CONSTRUCTION DU MESSAGE
    // =========================================

    function construireMessage(data) {
        return [
            "Bonjour DTS FX Académie,",
            "",
            "Je souhaite soumettre ma candidature.",
            "",
            "Nom : " + data.nom,
            "Téléphone : " + data.telephone,
            "Email : " + data.email,
            "Formule : " + data.formule,
            "Niveau : " + data.niveau,
            "Objectif : " + (data.objectif || "Non précisé")
        ].join("\n");
    }

    // =========================================
    // GESTION DES BOUTONS
    // =========================================

    function definirEtatBoutons(desactive) {
        if (btnWhatsapp) btnWhatsapp.disabled = desactive;
        if (btnGmail) btnGmail.disabled = desactive;
    }

    function ouvrirOnglet() {
        return window.open("about:blank", "_blank");
    }

    // =========================================
    // TRAITEMENT PRINCIPAL
    // =========================================

    async function traiterEnvoi(canal) {
        if (actionEnCours) return;

        const data = recupererDonnees();

        if (!data) return;

        actionEnCours = true;
        definirEtatBoutons(true);

        // Ouvrir l'onglet pendant le clic utilisateur
        const nouvelOnglet = ouvrirOnglet();

        try {
            // Enregistrer ou réutiliser la candidature
            await enregistrerUneSeuleFois(data);

            const message = construireMessage(data);

            let url;

            if (canal === "whatsapp") {
                url =
                    "https://wa.me/" +
                    ACADEMIE_WHATSAPP +
                    "?text=" +
                    encodeURIComponent(message);

            } else {
                const sujet = encodeURIComponent(
                    "Candidature DTS FX Académie"
                );

                url =
                    "https://mail.google.com/mail/?view=cm&fs=1&to=" +
                    encodeURIComponent(ACADEMIE_GMAIL) +
                    "&su=" +
                    sujet +
                    "&body=" +
                    encodeURIComponent(message);
            }

            // Préparer la confirmation uniquement pour WhatsApp
            if (canal === "whatsapp") {
               if (typeof window.preparerConfirmationWhatsApp === "function") {
                   window.preparerConfirmationWhatsApp();
                }
            }

            // Rediriger l'onglet ouvert
            if (nouvelOnglet && !nouvelOnglet.closed) {
                nouvelOnglet.location.href = url;
            } else {
                window.location.href = url;
            }

        } catch (erreur) {
            console.error("Erreur lors du traitement :", erreur);

            if (nouvelOnglet && !nouvelOnglet.closed) {
                nouvelOnglet.close();
            }

            alert(
                "Impossible de traiter votre candidature. " +
                "Vérifiez votre connexion et réessayez."
            );

        } finally {
            actionEnCours = false;
            definirEtatBoutons(false);
        }
    }

    // =========================================
    // EVENEMENTS
    // =========================================

    if (btnWhatsapp) {
        btnWhatsapp.addEventListener("click", (e) => {
            e.preventDefault();
            traiterEnvoi("whatsapp");
        });
    }

    if (btnGmail) {
        btnGmail.addEventListener("click", (e) => {
            e.preventDefault();
            traiterEnvoi("gmail");
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
    });
});
