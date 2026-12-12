// Classe de base (abstraction) pour tous les providers de musique.
// Elle définit la méthode commune getTopMusic() que chaque provider doit implémenter.

class MusicProvider {
  constructor(name) {
    // Empêche de créer directement un MusicProvider (classe abstraite)
    if (new.target === MusicProvider) {
      throw new Error("MusicProvider est une classe abstraite et ne peut pas être instanciée directement");
    }

    this.name = name;
  }

  // Méthode commune à tous les providers
  async getTopMusic() {
    throw new Error("La méthode getTopMusic() doit être implémentée par le provider");
  }
}

module.exports = MusicProvider;
