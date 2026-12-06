# SOA-cv

**Essayer en ligne : https://stephen077j.github.io/soa-cv/**

Éditeur de CV moderne façon Figma/Canva, **100 % local** — aucun compte, aucune base de données,
aucun serveur. Vos CV vivent dans votre navigateur (localStorage) et s'exportent en PDF, Word, PNG,
JPEG et JSON.

Points forts : **import PDF / Word fidèle au design** (2 colonnes, photo, barres de compétences
reconstruites), **intelligence CV rule-based** (parser, score /100, améliorations, poste ciblé),
**système de composants** réutilisables/liés type Figma, canvas complet (drag/snapping/groupes/
calques/auto-layout), 130+ templates, et une **interface premium** (mode clair/sombre).

## Démarrer

```bash
npm install
npm run dev       # http://localhost:5173
```

Build de production :

```bash
npm run build     # sortie dans dist/ — hébergeable sur n'importe quel serveur statique
npm run preview
```

## Fonctionnalités

### Gestion des CV
- Créer, **renommer** (double-clic ou bouton), dupliquer, supprimer, **archiver**, marquer en **favori**.
- Import/Export **JSON** (projet complet réimportable), sauvegarde automatique.

### Prêt à l'emploi
- Chaque template arrive **rempli** : photo d'exemple pré-placée (forme adaptée au style), sections
  préremplies avec texte d'exemple, icônes de contact déjà associées. On choisit un modèle, on
  remplace la photo, on saisit ses infos, on exporte — **sans jamais construire la mise en page**.
- **Photo** : clic sur la vignette (bouton), **double-clic** ou **glisser-déposer une image dessus**
  pour la remplacer instantanément ; molette = zoom ; 7 formes (cercle, arrondi, carré, hexagone,
  organique, ondulée, asymétrique) ; retournement H/V ; luminosité/contraste/saturation.
- **Page blanche** : template vierge pour construire son propre design, enregistrable comme modèle.

### Bibliothèque de templates
- **129 templates** : 5 classiques + 14 modèles « Écoles & entreprises / Styles » (Harvard, Stanford,
  Oxford, Google, Apple, Microsoft, Amazon, Meta, ATS Strict, Scandinave, Japonais, Premium,
  Infographique, Minimaliste) + 22 métiers (Développeur, Designer, UX, Marketing, Commercial,
  Comptabilité, Finance, RH, Juridique, Santé, Médecin, Avocat, Architecte, Enseignant, Étudiant,
  Ingénieur, Data, DevOps, Startup, Infographiste, Chef de projet, Consultant) × 5 mises en page,
  avec contenu d'exemple adapté au métier.
- **Recherche** et filtre par catégorie ; changer de template **sans perdre le contenu**.
- **Modèles personnalisés** : enregistrez votre mise en page actuelle comme modèle réutilisable.

### Canvas libre
- Blocs déplaçables et redimensionnables (8 poignées) sur pages A4 ou Letter.
- Guides magnétiques (maintenir `Alt` pour désactiver), grille optionnelle, zoom (⌘+molette).
- **Multi-sélection** (⇧+clic) avec alignement (gauche/centre/droite/haut/milieu/bas) et
  distribution horizontale/verticale.
- **Multi-pages** : chaque nouvelle page **reprend automatiquement le décor du template** (sidebar,
  bandes colorées) — il ne reste qu'à ajouter le contenu. Déplacer un bloc de page via le panneau
  (champ P), numérotation optionnelle.
- **Calques** : liste ordonnée des blocs avec masquer 👁, verrouiller 🔒, monter/descendre.

### Auto Layout & alignement (multi-sélection)
- **Auto Layout** : rangez la sélection en **Colonne** ou **Ligne** avec un espacement réglable
  (alignement + espacement égal, taille de chaque bloc conservée — le « Tidy up » de Figma).
- **Uniformiser la taille** : Même largeur / Même hauteur (colonnes de CV homogènes).
- **Aligner** (gauche/centre/droite/haut/milieu/bas) et **Distribuer** (espacement égal H/V).

### Contraintes d'ancrage (type Figma)
- Chaque bloc peut être ancré horizontalement (gauche / centré / droite / étiré) et verticalement
  (haut / centré / bas). Au changement de format **A4 ↔ Letter**, les blocs se replacent et se
  redimensionnent selon leur ancrage (les bandeaux et sidebars pleine largeur/hauteur suivent la page).

### Styles de texte globaux (type Figma)
- 5 styles réutilisables par CV (Titre H1, Titre H2, Sous-titre, Paragraphe, Légende). Liez un bloc à
  un style ; modifiez la mise en forme d'un bloc puis **« Mettre à jour le style »** → **tous les blocs
  du même style** se mettent à jour. « Détacher » rend le bloc indépendant.

### Groupes & composants liés
- **Groupes** : sélectionnez plusieurs blocs → « 🔗 Grouper » (⌘G) ; cliquer un membre resélectionne
  tout le groupe et le déplace d'un bloc. « Dégrouper » (⇧⌘G). Dupliquer un groupe crée un groupe indépendant.
- **Composants liés** : « Transformer en composant » lie le bloc ; insérez-en plusieurs instances,
  modifiez-en une, puis **« Mettre à jour les instances »** synchronise la définition et toutes les
  copies (contenu + style). « Détacher » rend une instance indépendante.

### Intelligence CV (sans IA, 100 % déterministe)
- **Import depuis texte** : collez le texte brut d'un CV → un moteur de règles (regex + mots-clés)
  détecte automatiquement le nom, le titre, le contact (e-mail/téléphone/LinkedIn/GitHub), et découpe
  en sections (Profil, Expérience, Formation, Compétences, Langues, Projets…). Les compétences avec
  « 85 % » deviennent des barres, les puces deviennent des listes, les dates structurent l'expérience.
- **Score CV /100** : bouton « 📊 Score » — note déterministe sur 4 axes (Complétude, ATS, Structure,
  Lisibilité) avec suggestions d'amélioration concrètes (ex. « Ajoutez des résultats chiffrés »).
- **Import PDF / Word (.docx) / texte** — deux modes :
  - **🎨 Fidèle au design** (PDF) : reconstruit le CV en **conservant la disposition d'origine** —
    chaque bloc de texte est replacé à ses vraies coordonnées, avec sa taille de police, donc les
    **2 colonnes, l'ordre et les positions sont préservés** et **rien n'est perdu**. Le résultat est
    entièrement éditable (chaque bloc reste modifiable) ; le bandeau coloré est repris au mieux.
  - **📝 Contenu seul** (PDF/Word/texte) : extrait le texte (avec dé-entrelacement des colonnes) et
    le réorganise proprement en une colonne — choisissez ensuite un template.
- **« ✨ Améliorer mon CV »** : moteur rule-based qui détecte les faiblesses (verbes faibles,
  première personne, puces incohérentes, absence de chiffres, sections manquantes) et corrige en un
  clic (« Chargé de » → « Piloté », retrait de « j'ai », majuscules/ponctuation des puces).
- **Historique de versions** : enregistrez des instantanés nommés et restaurez n'importe quel état
  (30 versions par CV, restauration annulable via ⌘Z).
- **🎯 Poste ciblé** : choisissez un métier (Développeur, Designer, Marketing, Data, Commercial, Chef
  de projet, Étudiant, RH) — SOA-cv compare votre CV aux mots-clés ATS attendus (% de couverture,
  présents/à ajouter) et suggère l'ordre des sections.

### Styles & thème
- **Styles de texte globaux** (Titre H1/H2, Sous-titre, Paragraphe, Légende) : liez un bloc à un
  style ; « Mettre à jour le style » propage la mise en forme à tous les blocs liés (comme Figma).
- Interface **premium** : mode clair/sombre soignés, verre dépoli, dégradés, micro-interactions ;
  le CV reste blanc pour l'impression.
- **🎯 Poste ciblé (Job Target)** : choisissez le métier visé (Développeur, Designer, Marketing, Data,
  Commercial, Chef de projet, Étudiant, RH) — SOA-cv calcule votre **couverture des mots-clés ATS**,
  liste ceux présents / à ajouter, et recommande l'ordre de priorité des sections + des conseils.
- **✨ Améliorer mon CV** : analyse rule-based des formulations + **corrections en un clic** :
  renforcer les verbes d'action (« Chargé de » → « Piloté »), retirer la 1re personne (« j'ai »),
  uniformiser les puces (majuscule, sans point final) ; détecte aussi puces sans chiffres, sections
  manquantes, paragraphes trop longs.
- **🕘 Historique des versions** : enregistrez des instantanés nommés et restaurez n'importe quel
  état antérieur (la restauration reste annulable). En plus de l'undo/redo 200 niveaux.

### Composants CV pré-remplis (jamais vides)
- Onglet **Composants** : un clic insère un bloc **complet, déjà rédigé et mis en forme**.
  - **Textes** : H1, H2, Sous-titre, Paragraphe, Citation, Liste à puces, Liste numérotée.
  - **Blocs CV pré-remplis** : Profil, Expérience (5 puces à impact), Formation (avec réalisations),
    Compétences (barres/niveaux), Langues, Projets, Certifications, Carte de contact.
  - **Par métier** : Expérience & Compétences **Développeur, Designer, Commercial, Étudiant** avec
    un phrasé professionnel et des métriques chiffrées réalistes.

### Intelligence CV & ATS
- **Validation avant export** : sections clés manquantes (Expérience/Formation/Compétences/Contact),
  nom non personnalisé, e-mail manquant, sections vides.
- **Export PDF « mode ATS »** : une colonne, texte pur, sans décor ni positionnement — maximise le
  parsing par les robots de recrutement (en plus du PDF « design fidèle »).

### Mise en forme riche inline
- Double-cliquez un bloc titre/texte : une **barre d'outils flottante** apparaît. Sélectionnez un mot
  ou une portion et appliquez **gras, italique, souligné, barré et couleur** — sur la sélection
  uniquement (comme Word/Canva). Le HTML est assaini à l'entrée et à l'import JSON.
- Bouton « effacer la mise en forme ». L'export DOCX convertit proprement en texte.

### Listes & composants réutilisables
- **Listes** en vrais `<ul>`/`<ol>` éditables : appuyer sur **Entrée** crée automatiquement la puce
  ou le numéro suivant (le symbole ne disparaît jamais). 6 styles : ● cercle, ■ carré, ◆ losange,
  ★ étoile, ✓ check, 1. numéroté.
- **Composants réutilisables** (onglet Composants) : 7 presets texte (Titre H1/H2, Sous-titre,
  Paragraphe, Citation, Liste à puces, Liste numérotée) + **« Transformer en composant »** —
  enregistrez n'importe quel bloc et réinsérez-le à volonté ; renommable, supprimable.

### Sections (17)
Identité, Profil, Contact, Expérience, Formation, Compétences, Langues, Certifications, Projets,
Publications, Récompenses, Bénévolat, Centres d'intérêt, Références, Réseaux sociaux,
Portfolio + QR, Texte libre.

### Éléments graphiques (19)
Photo (upload, **glisser-déposer**, **coller ⌘V**, zoom molette, recadrage, cercle/ellipse/carré/arrondi),
icône + texte (**1 990 icônes SVG Lucide** + **logos de marque SVG** — LinkedIn, GitHub, GitLab, X,
Facebook, Instagram, YouTube, WhatsApp, Telegram, Discord, Dribbble, Behance, Stack Overflow — + 80
emojis : recherche instantanée, favoris, couleur, taille, contour, rotation), étoiles, barres de
progression, **jauges circulaires**, **timelines**,
badges, encadrés, lignes, rectangles, cercles, **triangles, hexagones, demi-cercles, vagues, blobs,
bandes diagonales, rubans**, QR Code.

### Édition & propriétés
- Double-clic pour éditer le texte sur le canvas (avec correcteur orthographique du navigateur).
- Panneau contextuel : position X/Y, taille, page, **rotation**, **opacité**, alignement sur la
  page, police (**73 Google Fonts** à chargement dynamique : recherche, catégories, favoris, aperçu),
  taille, **gras/italique/souligné/capitales**, alignement (dont justifié), interligne, espacement
  des lettres, couleurs (sélecteur pro : palettes, récentes, favorites, **pipette**), fond,
  **dégradés** (2 couleurs + angle), **bordures**, **rayon des angles**, marge interne, **ombre**.
- **Menu contextuel clic droit** sur chaque bloc (dupliquer, copier/coller, verrouiller, ordre, supprimer).
- **Copier le style** (pinceau de mise en forme, ⌘⇧C / ⌘⇧V), alignement d'un bloc sur la page.
- **Palettes** : harmonisation automatique + **explorateur de palettes générées** (9 styles —
  Corporate, Moderne, Élégant, Pastel, Sombre, Coloré, Minimal, Créatif, Luxe — × harmonies mono/
  analogue/complément/triade, bouton « Régénérer » pour explorer ~100 variantes) + 8 palettes prédéfinies.
- **Styles de titre** : filet, barre latérale, bande colorée, souligné, encadré, simple.

### Export
- **PDF vectoriel** fidèle au canvas (couleurs de fond forcées à l'impression via
  `print-color-adjust`, A4/Letter, multi-pages, texte sélectionnable, compatible ATS).
- **Word éditable (.docx)** : contenu restructuré, facile à modifier (graphismes simplifiés).
- **Word fidèle (.docx)** : chaque page insérée en image pleine page — mise en page identique.
- **PNG / JPEG** haute résolution (2,5×), **copier l'image dans le presse-papiers**.
- **JSON** (projet complet).
- **Validation avant export** : nom non personnalisé, e-mail manquant, sections vides.

### Raccourcis clavier
`⌘Z`/`⇧⌘Z` annuler/rétablir (200 niveaux) · `⌘C`/`⌘V`/`⌘X` copier/coller/couper · `⌘D` dupliquer ·
`Suppr` supprimer · flèches = déplacer 1 px (`⇧` = 10 px) · `Échap` désélectionner.

### Interface
Mode clair/sombre (le CV reste blanc), plein écran, 3 zones (sections/éléments/templates/calques —
canvas — propriétés).

## Structure

```
src/
├── types.ts          # modèle de données (sections / frames / theme / pages)
├── templates.ts      # 129 templates : 5 moteurs de layout × thèmes métiers/écoles/styles
├── fonts.ts          # bibliothèque Google Fonts
├── icons.ts          # bibliothèque d'icônes avec recherche
├── store.ts          # état Zustand + historique + multi-sélection + presse-papiers
├── storage.ts        # persistance localStorage + migration v1→v2 + modèles perso
├── export.ts         # validation, JSON, PNG/JPEG, DOCX
├── canvas/           # pages, frames drag/resize/rotation, blocs, snapping
└── ui/               # TopBar, sidebar, panneau propriétés, accueil, builder
```

## Licence

MIT — voir [LICENSE](./LICENSE).
