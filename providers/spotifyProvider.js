// Provider 2 : Spotify
// Ce fichier récupère le Top 10 mondial depuis la playlist publique "Top 50 - Global".

const MusicProvider = require("./MusicProvider");

class SpotifyProvider extends MusicProvider {
  constructor() {
    super("Spotify");
    this.playlistUrl = "https://open.spotify.com/embed/playlist/37i9dQZEVXbMDoHDwVN2tF";
  }

  // getTopMusic() : récupère les 10 meilleures musiques depuis Spotify
  async getTopMusic() {
    // 1. On récupère la page embed de la playlist publique Spotify
    const response = await fetch(this.playlistUrl);
    if (!response.ok) {
      throw new Error("Erreur HTTP lors de la récupération de la playlist Spotify");
    }

    // 2. On lit le contenu HTML de la page
    const html = await response.text();

    // 3. On extrait le JSON placé dans la balise script __NEXT_DATA__
    const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s);
    if (!match) {
      throw new Error("Impossible de trouver les données Spotify dans la page");
    }

    // 4. On transforme ce texte JSON en objet JavaScript
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch (error) {
      throw new Error("Les données Spotify ne sont pas un JSON valide");
    }

    // 5. On accède à la liste des morceaux de la playlist
    const trackList = data?.props?.pageProps?.state?.data?.entity?.trackList;
    if (!Array.isArray(trackList) || trackList.length === 0) {
      throw new Error("La liste des musiques Spotify est introuvable ou vide");
    }

    // 6. On garde seulement les 10 premiers morceaux
    const top10 = trackList.slice(0, 10);

    // 7. Pour chaque morceau, on récupère les infos et l'image via oEmbed
    const musics = await Promise.all(
      top10.map(async (track, index) => {
        if (!track || !track.uri || !track.title || !track.subtitle) {
          throw new Error("Données manquantes pour une musique Spotify");
        }

        // L'URI a la forme "spotify:track:ID" -> on récupère l'ID
        const parts = track.uri.split(":");
        const trackId = parts[2];
        if (!trackId) {
          throw new Error("Identifiant Spotify manquant pour une musique");
        }

        // On construit le lien public de la musique
        const trackUrl = "https://open.spotify.com/track/" + trackId;

        // On appelle oEmbed pour obtenir l'image (thumbnail_url)
        const oembedResponse = await fetch(
          "https://open.spotify.com/oembed?url=" + encodeURIComponent(trackUrl)
        );
        if (!oembedResponse.ok) {
          throw new Error("Erreur HTTP lors de la récupération de l'image Spotify");
        }

        const oembedData = await oembedResponse.json();
        if (!oembedData.thumbnail_url) {
          throw new Error("Image manquante pour une musique Spotify");
        }

        // On retourne un objet simple avec les mêmes propriétés que le provider Apple
        return {
          rank: index + 1,
          title: track.title,
          artist: track.subtitle,
          image: oembedData.thumbnail_url,
          url: trackUrl
        };
      })
    );

    // 8. On retourne le tableau des 10 musiques
    return musics;
  }
}

// On exporte la classe pour pouvoir l'utiliser dans server.js
module.exports = SpotifyProvider;
