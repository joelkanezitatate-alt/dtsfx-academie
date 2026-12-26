import { db } from "./firebase-config.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Enregistrer une candidature dans Firestore
export async function enregistrerCandidature(data) {
  const candidature = {
    nom: data.nom,
    telephone: data.telephone,
    email: data.email,
    formule: data.formule,
    niveau: data.niveau,
    objectif: data.objectif,
    statut: "en_attente",
    createdAt: serverTimestamp()
  };

  const resultat = await addDoc(
    collection(db, "candidatures"),
    candidature
  );

  return resultat.id;
}