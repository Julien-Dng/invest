# Site vitrine de l’agence

## Démarrer

Avec Node.js 18 ou plus récent et npm disponibles, décompressez l’archive et ouvrez un terminal dans le dossier contenant `package.json`.

```sh
npm start
```

Ouvrez [la page d’accueil](http://localhost:3000/fr/) ou l’adresse affichée dans le terminal si le port 3000 est occupé. Gardez le terminal ouvert. Pour arrêter le site, appuyez sur Ctrl+C.

Aucun `npm install`, service externe ou compte à créer. Le serveur écoute uniquement sur cet ordinateur. Il faut passer par son adresse locale pour consulter le site.

## Personnaliser

Ouvrez les fichiers avec un éditeur de texte. Après chaque modification, redémarrez le serveur et rechargez la page. Pour un changement d’image ou de style, actualisez sans cache.

| Fichier | Modification |
| --- | --- |
| `contenu/reglages.json` | Nom, domaine sans https ni barre finale, boîte de contact, horaires, tarifs et mentions légales |
| `contenu/missions.json` | 41 fiches avec questions et renvois vers les identifiants des autres missions |
| `contenu/zones.json` | 11 fiches locales et territoriales |
| `contenu/faq.json` | Questions de la FAQ générale |
| `contenu/articles.json` | Articles, catégories et dates |
| `site.js` | Gabarits et textes des pages principales |
| `assets/` | Images, symbole, polices locales, styles et interactions |
| `serveur.js` et `courriel.js` | Service HTTP, validation et transmission des messages |

Le nom pilote aussi la signature, les titres et le pied de page. La première partie du nom forme la ligne principale du logo typographique. Si le nouveau nom est long, vérifiez l’en-tête aux petites largeurs. Le symbole provisoire peut être remplacé dans `assets/symbole.svg`.

Le champ `boite` contient uniquement la partie avant le signe @. L’adresse de contact est construite avec `domaine`. Les valeurs vides masquent le téléphone, les messageries, l’assurance et les réseaux. Pour les numéros, utilisez le format international avec indicatif. Pour les réseaux, utilisez des adresses HTTPS. Renseignez les numéros CAR, AGD et AUT et activez `afficherNumeros` après validation. La page des conditions générales est absente tant que `conditionsGenerales` est vide.

## Ajouter un article

Dupliquez un objet dans la liste des articles, en conservant la virgule entre deux objets. Donnez-lui un identifiant `slug` unique, en minuscules sans accent ni espace, et une date au format AAAA-MM-JJ. Utilisez l’une des cinq catégories affichées sur le blog. Le champ `image` correspond au nom d’un fichier local dans `assets`. Ajoutez un champ `alt` pour sa description. Dans `texte`, séparez les paragraphes par `\n\n`, commencez un intertitre par `## ` et chaque élément de liste par `- `. Les références officielles sont associées aux identifiants dans `refs` de `site.js`.

Chaque article enregistré est visible dès le redémarrage, même si sa date est future. L’accueil montre les trois plus récents. Le blog affiche neuf articles par page. Les catégories vides restent accessibles.

## Contact et envoi

Par défaut, le serveur valide la demande et renvoie un brouillon sans le conserver. Le visiteur choisit d’ouvrir sa messagerie ou de copier le texte. Il doit ensuite envoyer le message lui-même. Ne faites aucun essai réel vers l’adresse provisoire.

Pour activer l’envoi direct, utilisez une boîte configurée pour SMTP avec TLS implicite et authentification PLAIN. Définissez les variables d’environnement du processus Node avant le démarrage.

| Variable | Valeur |
| --- | --- |
| `SMTP_HOST` | Nom du serveur de messagerie |
| `SMTP_PORT` | Port TLS implicite, 465 par défaut |
| `SMTP_USER` | Identifiant de la boîte |
| `SMTP_PASS` | Mot de passe d’application |
| `SMTP_FROM` | Expéditeur autorisé, par défaut l’adresse de contact |

Le serveur sélectionne le mode direct quand l’hôte, l’identifiant et le mot de passe sont présents. Les secrets ne doivent jamais être ajoutés au ZIP. Le serveur ne lit pas de fichier .env automatiquement. La confirmation indique que le serveur SMTP a accepté le message. Vérifiez la réception et les indésirables avec la boîte définitive.

## Vérifier et transférer

Lancez `npm test` pour contrôler les pages, les liens internes et le formulaire sans envoi externe. Pour une sauvegarde, copiez le dossier complet après avoir arrêté le serveur. Sur un autre ordinateur, décompressez la sauvegarde, restaurez les variables d’environnement séparément et relancez `npm start`.

Pour un hébergement avec Node.js, placez le processus derrière un serveur HTTPS sur la même machine. Faites transmettre l’en-tête Host original et les chemins depuis la racine du domaine. N’exposez jamais le dossier source comme répertoire web. Adaptez la limitation de fréquence au proxy de confiance, car les demandes peuvent partager la même adresse réseau. Protégez toute préproduction distante par mot de passe. Conservez une copie des sources avant chaque mise à jour.

Les points en attente figurent dans `ANALYSE.md`.
