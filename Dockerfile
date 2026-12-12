# Image de base : Node.js 20 sur Alpine (version légère, adaptée aux conteneurs).
FROM node:20-alpine

# Dossier de travail dans le conteneur.
# Les commandes suivantes (COPY, CMD) s'exécuteront depuis ce dossier.
WORKDIR /app

# On copie les fichiers nécessaires au fonctionnement de l'application.
# On copie d'abord package.json, puis le code serveur, les providers et les fichiers publics.
COPY package.json ./
COPY server.js ./
COPY providers ./providers
COPY public ./public

# Le serveur Node écoute sur le port 3000.
# EXPOSE documente ce port pour Docker.
EXPOSE 3000

# Commande exécutée au démarrage du conteneur.
# Elle lance le serveur avec Node.js.
CMD ["node", "server.js"]
