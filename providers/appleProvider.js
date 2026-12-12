// Provider Apple Music : cette classe récupère le Top 10 des musiques depuis l'API Apple RSS.
// Elle hérite de MusicProvider, ce qui garantit qu'elle fournit la méthode getTopMusic().

const MusicProvider = require("./MusicProvider");

// "extends" crée l'héritage : AppleProvider est un type spécialisé de MusicProvider.
class AppleProvider extends MusicProvider {
  constructor() {
    // "super()" appelle le constructeur de la classe parente (MusicProvider).
    // Cela initialise les propriétés communes, ici le nom du provider.
    super("Apple Music");

    // URL de l'API Apple qui renvoie le top des morceaux au format JSON.
    this.url = "https://rss.applemarketingtools.com/api/v2/us/music/most-played/10/songs.json";
  }

  // getTopMusic() : récupère les données depuis Apple puis les transforme en format simple.
  // "async" permet d'utiliser "await" à l'intérieur de la méthode.
  async getTopMusic() {
    // 1. fetch() envoie une requête HTTP vers l'URL.
    // "await" attend la réponse du serveur avant de passer à la ligne suivante.
    const response = await fetch(this.url);

    // 2. On vérifie que la requête a réussi (statut HTTP 200-299).
    // response.ok vaut true si la réponse est correcte.
    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des musiques Apple");
    }

    // 3. response.json() lit le corps de la réponse et le convertit en objet JavaScript.
    // C'est aussi une opération asynchrone, donc on utilise "await".
    const data = await response.json();

    // 4. Les musiques sont dans data.feed.results (structure fournie par l'API Apple).
    const results = data.feed.results;

    // 5. map() parcourt le tableau et crée un nouveau tableau transformé.
    // Pour chaque élément, on ne garde que les champs utiles à notre application.
    // "index" sert à calculer le classement (rank) en commençant à 1.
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

    // 6. On retourne le tableau final au serveur, qui l'enverra au frontend en JSON.
    return musics;
  }
}

// On exporte la classe pour pouvoir l'utiliser dans server.js.
module.exports = AppleProvider;
