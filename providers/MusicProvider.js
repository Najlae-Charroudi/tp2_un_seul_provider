// Classe de base (abstraction) pour les providers de musique.
// Rôle : définir une structure commune que tous les providers devront respecter.
// Ainsi, le reste de l'application peut manipuler un provider sans dépendre des détails de l'API.

class MusicProvider {
  // Le constructeur reçoit le nom du provider (ex: "Apple Music").
  constructor(name) {
    // "new.target" permet de savoir quelle classe est réellement instanciée.
    // Si on tente d'instancier MusicProvider directement, on bloque l'opération.
    // Cela montre l'idée d'une classe "abstraite" : elle sert de modèle, pas d'objet final.
    if (new.target === MusicProvider) {
      throw new Error("MusicProvider est une classe abstraite et ne peut pas être instanciée directement");
    }

    // On stocke le nom du provider dans l'objet créé.
    this.name = name;
  }

  // Méthode commune attendue pour tous les providers.
  // "async" indique que la méthode renvoie une promesse (travail asynchrone).
  // Ici, on force les classes filles à fournir leur propre implémentation.
  async getTopMusic() {
    throw new Error("La méthode getTopMusic() doit être implémentée par le provider");
  }
}

// On exporte la classe pour pouvoir l'importer avec require() dans d'autres fichiers.
module.exports = MusicProvider;
