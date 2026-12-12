// Ce fichier récupère les données depuis le serveur et les affiche dans la page

// Fonction qui affiche une liste de musiques dans une section
function displayMusics(musics, listElement, providerName) {
  musics.forEach((music) => {
    const card = document.createElement("div");
    card.className = "music-card";

    // On prépare la ligne "date de sortie" seulement si elle existe
    let releaseDateLine = "";
    if (music.releaseDate) {
      releaseDateLine = `<p><strong>Date de sortie :</strong> ${music.releaseDate}</p>`;
    }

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

    listElement.appendChild(card);
  });
}

// Fonction qui charge le Top 10 d'un provider depuis l'API
async function loadProvider(apiUrl, listId, statusId, providerName) {
  const list = document.getElementById(listId);
  const status = document.getElementById(statusId);

  try {
    // 1. On appelle notre serveur sur la route de l'API
    const response = await fetch(apiUrl);

    // 2. On lit la réponse JSON
    const data = await response.json();

    // 3. On vérifie si la requête a réussi
    if (!response.ok) {
      const message = data.error || "Erreur serveur";
      throw new Error(message);
    }

    // 4. On vide le message de chargement
    status.textContent = "";

    // 5. On affiche les musiques
    displayMusics(data, list, providerName);
  } catch (error) {
    // En cas d'erreur, on affiche un message clair dans cette section seulement
    status.textContent = "Impossible de charger les musiques " + providerName + ".";
    status.className = "status error";
  }
}

// On lance les deux chargements séparément
// Chaque provider est indépendant : si un échoue, l'autre s'affiche quand même
loadProvider("/api/apple", "apple-list", "apple-status", "Apple Music");
loadProvider("/api/spotify", "spotify-list", "spotify-status", "Spotify");
