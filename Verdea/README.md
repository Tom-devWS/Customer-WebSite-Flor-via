# Paysagisme V13 · Svelte 4 et Node.js 24

## Tester sur PC
Extraire le projet entier, puis lancer Apercu-Windows.cmd depuis Paysagiste4. Conserver le terminal ouvert. Dans le dépôt Git sans le dossier build, utiliser npm.cmd ci puis npm.cmd run build et npm.cmd start. Le développement fonctionne avec npm.cmd run dev. Le serveur local utilise par défaut le dossier personnel .loris-maquette. Sauvegarder la base avant migration. Le premier démarrage ajoute deux colonnes et déconnecte les sessions V12. Les comptes existants doivent confirmer leur adresse à la prochaine connexion. Ne jamais transférer cette base de test en production.

Sans clé en local, le code est affiché dans le terminal et aucun e-mail ne part. Les validations simulées sont distinctes des validations réelles. Utiliser des données fictives. Au premier lancement sans administrateur, copier le code administrateur du terminal puis choisir Mon compte et Première activation administrateur.

## E-mails avec Resend
Dans le dossier du projet, utiliser .env local ou copier .env.example en .env. Ne jamais versionner ce fichier. Pour tester, régler MAIL_MODE=test, TEST_TO sur la boîte du testeur, MAIL_FROM sur une adresse autorisée, RESEND_API_KEY sur une clé d’envoi privée. Relancer le serveur. Avec onboarding@resend.dev, seul le destinataire propriétaire du compte Resend peut recevoir les messages. Pour d’autres utilisateurs, vérifier un domaine expéditeur puis changer MAIL_FROM.

Chaque inscription requiert un code à six chiffres (10 minutes, 5 essais, une minute entre deux envois). Recommencer en cas de redémarrage du serveur. Les demandes enregistrées envoient une notification. Le téléchargement de brouillon ne déclenche pas d’envoi. En test, les demandes du testeur vérifié sont complètes. Pour les autres utilisateurs, la notification inclut uniquement le numéro, le type de prestation et la commune. L’échec d’envoi est signalé dans Mes réservations et dans l’administration. Il n’y a pas de relance automatique.

## Hébergement
Le dépôt de code peut rester privé sur GitHub. Le site requiert Node.js et un volume SQLite persistant. GitHub Pages ne suffit pas. Le Dockerfile et render.yaml proposent un déploiement sur Render avec une offre payante et un disque de 1 Go. Vérifier le tarif et les droits avant de créer le service. Une seule instance. Renseigner SITE_ORIGIN avec l’origine HTTPS exacte sans barre finale, LM_DATA=/data, un ADMIN_SETUP_CODE aléatoire privé d’au moins 24 caractères (généré par le modèle Render), et les quatre variables d’envoi précédentes. Le domaine du service doit correspondre à SITE_ORIGIN. Ne pas utiliser de données réelles avec le mode test.

Avant ouverture publique, faire valider par Loris le contenu, les droits sur les images, les coordonnées, les notices légales et la confidentialité. Vérifier HTTPS, sauvegardes, restauration et livraison réelle des messages. Pour les vrais devis, définir MAIL_MODE=live et BOOKING_TO sur l’adresse professionnelle autorisée puis retirer TEST_TO. Ne jamais mélanger le fichier .env local et les secrets de l’hébergeur.

## Navigation et avis
Le bouton Retour reprend la page précédente du site ou revient à l’accueil en accès direct. Dans le devis, il remonte d’abord les étapes. Le dernier brouillon est conservé en mémoire dans le même onglet lors d’un retour par l’historique, sans garantie après rechargement.

Dans Mon compte, une intervention terminée propose Donner mon avis. La note de 1 à 5 et le commentaire de 5 à 800 caractères sont publiés immédiatement sur Avis avec la date et le type de travaux. L’auteur peut modifier ou retirer cet avis. Aucun nom de compte, e-mail ni descriptif privé du chantier n’est affiché automatiquement. Ne pas saisir de données personnelles dans le commentaire. La base V11 est réutilisée localement et la nouvelle table est créée au démarrage. Ne pas lancer les deux versions simultanément.

## Sources photographiques
Maquette privée. Confirmer les droits de réutilisation avant publication.

- chantier-0.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-5.jpeg
- chantier-1.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-8.jpeg
- chantier-2.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-23.jpeg
- chantier-3.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-4.jpeg
- chantier-4.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-14.jpeg
- chantier-5.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-24.jpeg
- chantier-6.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-3.jpeg
- chantier-7.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-2.jpeg
- chantier-8.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-1.jpeg
- chantier-9.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-22.jpeg
- chantier-10.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-21.jpeg
- chantier-11.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-19.jpeg
- chantier-12.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-18.jpeg
- chantier-13.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-17.jpeg
- chantier-14.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-16.jpeg
- chantier-15.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-15.jpeg
- chantier-16.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-13.jpeg
- chantier-17.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-12.jpeg
- chantier-18.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-11.jpeg
- chantier-19.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-9.jpeg
- chantier-20.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-7.jpeg
- chantier-21.jpg — https://mueller-paysagiste.ch/wp-content/uploads/2024/05/paysagiste-sierre-vercorin-valais-6.jpeg