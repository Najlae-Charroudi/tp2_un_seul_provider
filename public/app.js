// Ce fichier gère la partie "frontend" (côté navigateur).
// Il appelle l'API du serveur (/api/apple), puis affiche les musiques dans la page HTML.

// Cette fonction affiche une liste de musiques dans la section prévue.
// Paramètres :
// - musics : tableau d'objets musique reçu du serveur
// - listElement : élément HTML où insérer les cartes
// - providerName : nom du provider à afficher dans le lien
function displayMusics(musics, listElement, providerName) {
  // forEach() parcourt chaque musique du tableau.
  musics.forEach((music) => {
    // On crée un élément <div> qui représentera une carte musique.
    const card = document.createElement("div");
    card.className = "music-card";

    // On prépare la ligne "date de sortie" seulement si l'information existe.
    let releaseDateLine = "";
    if (music.releaseDate) {
      releaseDateLine = `<p><strong>Date de sortie :</strong> ${music.releaseDate}</p>`;
    }

    // innerHTML permet d'insérer le contenu HTML de la carte.
    // Les valeurs proviennent des données renvoyées par l'API.
    card.innerHTML = `
      <div class="rank">${music.rank}</div>
      <img src="${music.image}" alt="Pochette de ${music.title}">
      <div class="music-info">
        <h3>${music.title}</h3>
        <p><strong>Artiste :</strong> ${music.artist}</p>
        ${releaseDateLine}
        <p><a href="${music.url}" target="_blank">Écouter sur ${providerName}</a></p>
      </div>
    `;

    // On ajoute la carte dans la liste affichée à l'écran.
    listElement.appendChild(card);
  });
}

// Cette fonction charge le Top 10 depuis l'API du serveur.
// "async" permet d'utiliser "await" pour attendre les réponses réseau.
async function loadAppleMusic() {
  // On récupère les éléments HTML ciblés par leur identifiant.
  const list = document.getElementById("apple-list");
  const status = document.getElementById("apple-status");

  try {
    // 1. fetch() appelle notre serveur local sur la route /api/apple.
    // Le navigateur envoie une requête HTTP GET.
    const response = await fetch("/api/apple");

    // 2. response.json() convertit la réponse JSON en objet/tableau JavaScript.
    const data = await response.json();

    // 3. Si le serveur renvoie une erreur HTTP, on lève une erreur côté frontend.
    if (!response.ok) {
      const message = data.error || "Erreur serveur";
      throw new Error(message);
    }

    // 4. On vide le message de chargement car les données sont prêtes.
    status.textContent = "";

    // 5. On affiche les musiques reçues.
    displayMusics(data, list, "Apple Music");
  } catch (error) {
    // En cas d'erreur (réseau, serveur, JSON), on affiche un message clair à l'utilisateur.
    status.textContent = "Impossible de charger les musiques Apple Music.";
    status.className = "status error";
  }
}

// Point d'entrée du script : on lance le chargement au moment où le fichier est exécuté.
loadAppleMusic();
