// Provider 1 : Apple RSS
// Ce fichier contient la classe qui récupère le Top 10 des musiques depuis Apple.

const MusicProvider = require("./MusicProvider");

class AppleProvider extends MusicProvider {
  constructor() {
    super("Apple Music");
    this.url = "https://rss.applemarketingtools.com/api/v2/us/music/most-played/10/songs.json";
  }

  // getTopMusic() : récupère les 10 meilleures musiques depuis l'API Apple
  async getTopMusic() {
    // 1. On envoie une requête HTTP vers l'URL Apple
    const response = await fetch(this.url);

    // 2. On vérifie que la réponse est correcte (code 200)
    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des musiques Apple");
    }

    // 3. On transforme la réponse en objet JavaScript (JSON)
    const data = await response.json();

    // 4. Les 10 musiques se trouvent dans data.feed.results
    const results = data.feed.results;

    // 5. On garde seulement les informations demandées pour chaque musique
    const musics = results.map((item, index) => {
      return {
        rank: index + 1,
        title: item.name,
        artist: item.artistName,
        image: item.artworkUrl100,
        releaseDate: item.releaseDate,
        url: item.url
      };
    });

    // 6. On retourne le tableau des 10 musiques
    return musics;
  }
}

// On exporte la classe pour pouvoir l'utiliser dans server.js
module.exports = AppleProvider;
