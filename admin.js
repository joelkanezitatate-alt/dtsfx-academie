
import { auth, db } from "./firebase-config.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Administrateurs autorisés
const ADMIN_UIDS = [
  "qNkkll4dXzSXiRHmY9xwC0lg8Fb2",
  "IGsRoZCdpeOWmJEFFJyNr5Fmlc12"
];

// Éléments HTML
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const loginForm = document.getElementById("adminLoginForm");
const loginMessage = document.getElementById("loginMessage");
const adminConnecte = document.getElementById("adminConnecte");

const candidaturesTable = document.getElementById("candidaturesTable");

const totalCandidatures = document.getElementById("totalCandidatures");
const enAttente = document.getElementById("enAttente");
const acceptees = document.getElementById("acceptees");
const refusees = document.getElementById("refusees");

const rechercheCandidat = document.getElementById("rechercheCandidat");
const filtreStatut = document.getElementById("filtreStatut");

const detailModal = document.getElementById("detailModal");
const detailContenu = document.getElementById("detailContenu");
const noteInterne = document.getElementById("noteInterne");
const sauvegarderNote = document.getElementById("sauvegarderNote");
const fermerModal = document.getElementById("fermerModal");

// Données et écoute Firestore
let toutesLesCandidatures = [];
let arreterEcouteCandidatures = null;
let candidatureSelectionnee = null;

// Traduction des statuts
const nomsStatuts = {
  en_attente: "En attente",
  acceptee: "Acceptée",
  refusee: "Refusée"
};

// Afficher les statistiques
function mettreAJourStatistiques(candidatures) {
  totalCandidatures.textContent = candidatures.length;

  enAttente.textContent = candidatures.filter(
    c => c.statut === "en_attente"
  ).length;

  acceptees.textContent = candidatures.filter(
    c => c.statut === "acceptee"
  ).length;

  refusees.textContent = candidatures.filter(
    c => c.statut === "refusee"
  ).length;
}

// Afficher les candidatures
function afficherCandidatures(candidatures) {
  candidaturesTable.textContent = "";

  if (candidatures.length === 0) {
    const ligne = document.createElement("tr");
    const cellule = document.createElement("td");

    cellule.colSpan = 6;
    cellule.textContent = "Aucune candidature trouvée.";
    ligne.appendChild(cellule);
    candidaturesTable.appendChild(ligne);

    return;
  }

  candidatures.forEach(candidature => {
    const ligne = document.createElement("tr");

    const nom = document.createElement("td");
    nom.textContent = candidature.nom || "—";

    const telephone = document.createElement("td");
    telephone.textContent = candidature.telephone || "—";

    const formule = document.createElement("td");
    formule.textContent = candidature.formule || "—";

    const niveau = document.createElement("td");
    niveau.textContent = candidature.niveau || "—";

    const statut = document.createElement("td");
    const badge = document.createElement("span");

    badge.className = "status status-" + candidature.statut;
    badge.textContent = nomsStatuts[candidature.statut] || "Inconnu";

    statut.appendChild(badge);

    const action = document.createElement("td");
    const boutons = document.createElement("div");
    boutons.className = "action-buttons";

    const boutonDetails = document.createElement("button");
    boutonDetails.textContent = "Détails";
    boutonDetails.className = "details";
    boutonDetails.type = "button";

    boutonDetails.addEventListener("click", () => {
      ouvrirDetails(candidature);
    });

    const boutonAccepter = document.createElement("button");
    boutonAccepter.textContent = "Accepter";
    boutonAccepter.className = "accept";
    boutonAccepter.type = "button";

    boutonAccepter.addEventListener("click", () => {
      modifierStatutCandidature(candidature.id, "acceptee");
    });

    const boutonRefuser = document.createElement("button");
    boutonRefuser.textContent = "Refuser";
    boutonRefuser.className = "reject";
    boutonRefuser.type = "button";

    boutonRefuser.addEventListener("click", () => {
      modifierStatutCandidature(candidature.id, "refusee");
    });

    boutons.append(boutonDetails);

    if (candidature.statut !== "acceptee") {
      boutons.append(boutonAccepter);
    }

    if (candidature.statut !== "refusee") {
      boutons.append(boutonRefuser);
    }
    const boutonAttente = document.createElement("button");
    boutonAttente.textContent = "En attente";
    boutonAttente.className = "details";
    boutonAttente.type = "button";

    boutonAttente.addEventListener("click", () => {
    modifierStatutCandidature(candidature.id, "en_attente");
    });
    
    if (candidature.statut !== "en_attente") {
     boutons.append(boutonAttente);
    }
    action.appendChild(boutons);

    ligne.append(
      nom,
      telephone,
      formule,
      niveau,
      statut,
      action
    );

    candidaturesTable.appendChild(ligne);
  });
}

// Recherche et filtrage
function appliquerFiltres() {
  const recherche = rechercheCandidat.value
    .trim()
    .toLowerCase();

  const statutChoisi = filtreStatut.value;

  const resultats = toutesLesCandidatures.filter(candidature => {
    const nom = (candidature.nom || "").toLowerCase();
    const telephone = (candidature.telephone || "").toLowerCase();

    const correspondRecherche =
      nom.includes(recherche) ||
      telephone.includes(recherche);

    const correspondStatut =
      statutChoisi === "tous" ||
      candidature.statut === statutChoisi;

    return correspondRecherche && correspondStatut;
  });

  afficherCandidatures(resultats);
}

rechercheCandidat.addEventListener("input", appliquerFiltres);
filtreStatut.addEventListener("change", appliquerFiltres);

// Modifier le statut
async function modifierStatutCandidature(id, nouveauStatut) {
  const confirmation = confirm(
    `Voulez-vous vraiment ${nouveauStatut === "acceptee" ? "accepter" : "refuser"} cette candidature ?`
  );

  if (!confirmation) return;

  try {
    await updateDoc(
      doc(db, "candidatures", id),
      { statut: nouveauStatut }
    );

  } catch (erreur) {
    console.error("Erreur de modification :", erreur);
    alert("Impossible de modifier le statut. Réessayez.");
  }
}

// Afficher la date
function formaterDate(timestamp) {
  if (!timestamp || typeof timestamp.toDate !== "function") {
    return "Date indisponible";
  }

  return timestamp.toDate().toLocaleString("fr-FR");
}

// Ajouter une ligne de détail
function ajouterDetail(titre, valeur) {
  const ligne = document.createElement("div");
  ligne.className = "detail-row";

  const libelle = document.createElement("strong");
  libelle.textContent = titre;

  const contenu = document.createElement("span");
  contenu.textContent = valeur || "Non renseigné";

  ligne.append(libelle, contenu);
  detailContenu.appendChild(ligne);
}

// Ouvrir la fiche du candidat
function ouvrirDetails(candidature) {
  candidatureSelectionnee = candidature;

  detailContenu.textContent = "";

  ajouterDetail("Nom", candidature.nom);
  ajouterDetail("Téléphone", candidature.telephone);
  ajouterDetail("Adresse e-mail", candidature.email);
  ajouterDetail("Formule", candidature.formule);
  ajouterDetail("Niveau", candidature.niveau);
  ajouterDetail("Objectif", candidature.objectif);
  ajouterDetail(
    "Statut",
    nomsStatuts[candidature.statut] || "Inconnu"
  );
  ajouterDetail(
    "Date de candidature",
    formaterDate(candidature.createdAt)
  );

  noteInterne.value = candidature.noteInterne || "";

  detailModal.style.display = "block";
}

// Fermer la fiche
function fermerDetails() {
  detailModal.style.display = "none";
  candidatureSelectionnee = null;
}

fermerModal.addEventListener("click", fermerDetails);

detailModal.addEventListener("click", event => {
  if (event.target === detailModal) {
    fermerDetails();
  }
});

// Enregistrer une note interne
sauvegarderNote.addEventListener("click", async () => {
  if (!candidatureSelectionnee) return;

  const texteNote = noteInterne.value.trim();

  sauvegarderNote.disabled = true;
  sauvegarderNote.textContent = "Enregistrement...";

  try {
    await updateDoc(
      doc(db, "candidatures", candidatureSelectionnee.id),
      {
        noteInterne: texteNote,
        noteUpdatedAt: serverTimestamp()
      }
    );

    alert("Note interne enregistrée.");

  } catch (erreur) {
    console.error("Erreur d'enregistrement de la note :", erreur);
    alert("Impossible d'enregistrer la note. Réessayez.");

  } finally {
    sauvegarderNote.disabled = false;
    sauvegarderNote.textContent = "Enregistrer la note";
  }
});

// Écouter Firestore en temps réel
function ecouterCandidatures() {
  const requete = query(
    collection(db, "candidatures"),
    orderBy("createdAt", "desc")
  );

  arreterEcouteCandidatures = onSnapshot(
    requete,
    instantane => {
      toutesLesCandidatures = instantane.docs.map(document => ({
        id: document.id,
        ...document.data()
      }));

      mettreAJourStatistiques(toutesLesCandidatures);
      appliquerFiltres();
    },
    erreur => {
      console.error("Erreur Firestore :", erreur);
      alert("Impossible de charger les candidatures.");
    }
  );
}

// Vérifier la session Firebase
onAuthStateChanged(auth, async user => {
  if (user && ADMIN_UIDS.includes(user.uid)) {
    adminConnecte.textContent = "Connecté : " + user.email;
    loginSection.style.display = "none";
    dashboardSection.style.display = "block";

    if (!arreterEcouteCandidatures) {
      ecouterCandidatures();
    }

  } else {
    if (arreterEcouteCandidatures) {
      arreterEcouteCandidatures();
      arreterEcouteCandidatures = null;
    }

    toutesLesCandidatures = [];

    if (user) {
      await signOut(auth);
    }
    
    adminConnecte.textContent = "";
    loginSection.style.display = "block";
    dashboardSection.style.display = "none";

    if (user) {
      loginMessage.textContent =
        "Accès refusé : ce compte n'est pas administrateur.";
    }
  }
});

// Connexion
loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;

  loginMessage.textContent = "Connexion en cours...";

  try {
    const resultat = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (!ADMIN_UIDS.includes(resultat.user.uid)) {
      await signOut(auth);

      loginMessage.textContent =
        "Accès refusé : ce compte n'est pas administrateur.";
    }

  } catch (erreur) {
    console.error("Erreur de connexion :", erreur);

    loginMessage.textContent =
      "Connexion impossible. Vérifiez vos identifiants.";
  }
});

// Déconnexion
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (erreur) {
    console.error("Erreur de déconnexion :", erreur);
    alert("La déconnexion a échoué.");
  }
});
