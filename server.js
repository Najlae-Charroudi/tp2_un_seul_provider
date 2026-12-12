// Serveur web simple (Node.js natif, sans bibliothèque externe)
// Il sert les fichiers du dossier "public" et fournit les API /api/apple et /api/spotify

const http = require("http");
const fs = require("fs");
const path = require("path");
const AppleProvider = require("./providers/appleProvider");
const SpotifyProvider = require("./providers/spotifyProvider");

const PORT = 3000;

// On crée les providers (une instance par source de musique)
const providers = {
  apple: new AppleProvider(),
  spotify: new SpotifyProvider()
};

// Cette fonction envoie un fichier (html, css, js) au navigateur
function serveStaticFile(res, filePath) {
  const ext = path.extname(filePath);

  // On choisit le type de contenu selon l'extension du fichier
  const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8"
  };

  const contentType = contentTypes[ext] || "text/plain; charset=utf-8";

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Fichier non trouvé");
      return;
    }

    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
}

// Cette fonction appelle un provider et renvoie la réponse JSON
async function sendProviderMusic(res, provider, errorMessage) {
  try {
    const musics = await provider.getTopMusic();
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(musics));
  } catch (error) {
    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: errorMessage }));
  }
}

// Création du serveur HTTP
const server = http.createServer(async (req, res) => {
  // Route API : renvoie le Top 10 Apple au format JSON
  if (req.url === "/api/apple" && req.method === "GET") {
    await sendProviderMusic(res, providers.apple, "Impossible de récupérer les musiques Apple");
    return;
  }

  // Route API : renvoie le Top 10 Spotify au format JSON
  if (req.url === "/api/spotify" && req.method === "GET") {
    await sendProviderMusic(res, providers.spotify, "Impossible de récupérer les musiques Spotify");
    return;
  }

  // Sinon : on sert les fichiers du dossier public
  let filePath;
  if (req.url === "/") {
    filePath = path.join(__dirname, "public", "index.html");
  } else {
    filePath = path.join(__dirname, "public", req.url);
  }

  serveStaticFile(res, filePath);
});

// Démarrage du serveur sur le port 3000
server.listen(PORT, () => {
  console.log("Serveur démarré sur http://localhost:" + PORT);
});
