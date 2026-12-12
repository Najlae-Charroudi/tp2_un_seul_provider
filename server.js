// Serveur web simple (Node.js natif, sans bibliothèque externe).
// Ce fichier crée un serveur HTTP qui :
// - sert les fichiers statiques du dossier "public" (HTML, CSS, JS)
// - expose une route API "/api/apple" pour renvoyer le Top 10 Apple Music en JSON

// On importe les modules natifs de Node.js.
const http = require("http"); // Permet de créer un serveur HTTP.
const fs = require("fs"); // Permet de lire les fichiers (HTML, CSS, JS) depuis le disque.
const path = require("path"); // Permet de construire des chemins de fichiers de façon portable.

// On importe le provider Apple Music.
// AppleProvider hérite de MusicProvider : il respecte la même structure (méthode getTopMusic()).
const AppleProvider = require("./providers/appleProvider");

// Port d'écoute du serveur (le conteneur Docker expose aussi ce port).
const PORT = 3000;

// On crée une instance du provider Apple.
// Cette instance sera utilisée quand le client appellera la route /api/apple.
const appleProvider = new AppleProvider();

// Cette fonction envoie un fichier statique (html, css, js) au navigateur.
function serveStaticFile(res, filePath) {
  // path.extname() récupère l'extension du fichier (ex: ".html", ".css").
  const ext = path.extname(filePath);

  // On associe chaque extension à un type MIME pour que le navigateur interprète bien le fichier.
  const contentTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8"
  };

  const contentType = contentTypes[ext] || "text/plain; charset=utf-8";

  // fs.readFile() lit le fichier sur le disque de manière asynchrone.
  // Le callback reçoit une erreur (err) ou le contenu du fichier (content).
  fs.readFile(filePath, (err, content) => {
    if (err) {
      // Si le fichier n'existe pas, on renvoie une erreur HTTP 404.
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Fichier non trouvé");
      return;
    }

    // Si tout va bien, on renvoie le fichier avec le bon type de contenu.
    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
}

// Cette fonction appelle le provider Apple et renvoie la réponse au format JSON.
// Elle est "async" car elle utilise "await" pour attendre la réponse de l'API.
async function sendAppleMusic(res) {
  try {
    // On appelle la méthode getTopMusic() du provider.
    // "await" met en pause cette fonction jusqu'à ce que la promesse soit résolue.
    const musics = await appleProvider.getTopMusic();

    // On envoie la liste des musiques au client en JSON.
    // JSON.stringify() transforme l'objet/tableau JavaScript en texte JSON.
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(musics));
  } catch (error) {
    // En cas d'erreur (API indisponible, problème réseau, etc.), on renvoie une erreur 500.
    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: "Impossible de récupérer les musiques Apple" }));
  }
}

// Création du serveur HTTP.
// La fonction callback est exécutée à chaque requête reçue (navigateur, fetch, etc.).
const server = http.createServer(async (req, res) => {
  // Route API : renvoie le Top 10 Apple Music au format JSON.
  // On vérifie à la fois l'URL demandée et la méthode HTTP.
  if (req.url === "/api/apple" && req.method === "GET") {
    await sendAppleMusic(res);
    return;
  }

  // Sinon, on considère que la requête demande un fichier du dossier "public".
  let filePath;
  if (req.url === "/") {
    // Si l'utilisateur demande la racine "/", on renvoie la page principale.
    filePath = path.join(__dirname, "public", "index.html");
  } else {
    // Sinon, on cherche le fichier demandé dans le dossier public (ex: /style.css).
    filePath = path.join(__dirname, "public", req.url);
  }

  serveStaticFile(res, filePath);
});

// Démarrage du serveur : il écoute les requêtes sur le port défini.
server.listen(PORT, () => {
  console.log("Serveur démarré sur http://localhost:" + PORT);
});
