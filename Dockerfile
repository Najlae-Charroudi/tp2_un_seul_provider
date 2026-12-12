# Image Node.js 20 (version légère Alpine)
FROM node:20-alpine

# Dossier de travail dans le conteneur
WORKDIR /app

# On copie les fichiers du projet dans le conteneur
COPY package.json ./
COPY server.js ./
COPY providers ./providers
COPY public ./public

# Le serveur écoute sur le port 3000
EXPOSE 3000

# Commande de démarrage du serveur
CMD ["node", "server.js"]
