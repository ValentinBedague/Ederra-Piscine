// Liste des revendeurs Nautea Piscine — seul fichier à modifier pour ajouter / changer un revendeur.
//
// Pour ajouter un revendeur : copier un bloc { ... }, puis remplir les champs.
//   slug       identifiant unique utilisé dans l'adresse de sa page (minuscules, tirets, sans accents)
//              ex. 'piscines-dupont-bayonne' -> /revendeurs/piscines-dupont-bayonne
//              Ne plus le changer une fois la page en ligne (ou lister l'ancien dans anciensSlugs : il sera redirigé)
//   presentationTitre, presentation  titre et texte de présentation affichés sous la photo (facultatif, mais utile
//              au référencement ; séparer les paragraphes par une ligne vide)
//   photo      photo de la devanture ou d'une réalisation, à déposer dans images/revendeurs/ (laisser '' = visuel par défaut)
//   photoAlt   description de la photo (facultatif ; par défaut 'Devanture de … à …')
//   logo       logo du revendeur, affiché sur sa fiche (facultatif)
//   galerie    autres photos, affichées en galerie sur la fiche (facultatif) : [{ src: '/images/revendeurs/….webp', alt: 'description' }, …]
//   villeAffichee  ville mise en avant sur la carte et en tête de fiche, si elle parle plus que la commune (facultatif ; l'adresse reste inchangée)
//   situation  court paragraphe affiché dans les coordonnées (ex. 'Le magasin se situe à l'entrée de la zone…')
//   email      obligatoire : les demandes de devis de la fiche sont envoyées à cette adresse
//   telephone  laisser '' si inconnu (affiché "à compléter")
//   site, horaires : laisser '' si inconnu, la ligne n'est alors pas affichée
//   exemple    true = fiche de démonstration (badge "Exemple") — à supprimer pour les vrais revendeurs
const NAUTEA_REVENDEURS = [
  {
    slug: 'terra-pixine-pau',
    anciensSlugs: ['terra-pixine-beuste'],
    nom: 'Terra-Pixine',
    adresse: '6 rue des Pêcheurs',
    codePostal: '64800',
    ville: 'Beuste',
    villeAffichee: 'Pau',
    telephone: '06 17 82 29 59',
    email: 'contact@terra-pixine.com',
    site: 'www.terrapixine.com',
    horaires: '',
    situation: '',
    presentationTitre: 'Votre piscine Nautea près de Pau',
    presentation: `Terra-Pixine est le revendeur Nautea Piscine du secteur de Pau. Installée à Beuste, l'entreprise vous accompagne dans votre projet de piscine en béton armé à structure en blocs polystyrène, selon la formule qui vous convient : Kit Autonome, Kit Accompagné ou Prête-à-Plonger.

Vous avez un projet ? Contactez Terra-Pixine par téléphone ou demandez votre devis en ligne : votre demande lui est transmise directement.`,
    photo: '/images/revendeurs/terra-pixine-beuste.webp',
    photoAlt: 'Piscine réalisée par Terra-Pixine, avec plage en moquette de marbre',
    logo: '/images/revendeurs/terra-pixine-logo.webp',
    galerie: [
      { src: '/images/revendeurs/terra-pixine-galerie-1.webp', alt: 'Piscine réalisée par Terra-Pixine, vue sur les Pyrénées' },
      { src: '/images/revendeurs/terra-pixine-galerie-2.webp', alt: 'Plage de piscine en moquette de marbre bicolore réalisée par Terra-Pixine' },
    ],
  },
];

// Utilisé par le site (navigateur) et par l'envoi des formulaires (api/contact.js)
if (typeof window !== 'undefined') window.NAUTEA_REVENDEURS = NAUTEA_REVENDEURS;
if (typeof module !== 'undefined') module.exports = NAUTEA_REVENDEURS;
