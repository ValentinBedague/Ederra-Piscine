// Nautea Piscine - Serveur du site (Railway)
//
// - Sert uniquement les fichiers publics du site (pages, css, js, images, icônes)
// - Adresses propres : /prestations sert prestations.html, /prestations.html redirige vers /prestations
// - Fiches revendeurs : /revendeurs/<slug>, générées ici depuis js/revendeurs-data.js (indexables, ajoutées au sitemap)
// - /api/contact : envoi des formulaires par email (api/contact.js, via Resend)
// - Redirige nautea-piscine.fr vers www.nautea-piscine.fr, et http vers https
//
// Variables d'environnement : PORT (fourni par Railway), RESEND_API_KEY, CONTACT_EMAIL, FROM_EMAIL

const fs = require('fs');
const path = require('path');
const express = require('express');
const contact = require('./api/contact.js');
const REVENDEURS = require('./js/revendeurs-data.js');
const fiches = require('./js/revendeurs.js');

const app = express();
const ROOT = __dirname;
const DOMAINE = 'nautea-piscine.fr';
const SITE = `https://www.${DOMAINE}`;
const PAGES = ['prestations', 'contact', 'revendeurs', 'mentions-legales', 'confidentialite'];
const FICHIERS_RACINE = ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'robots.txt'];

app.disable('x-powered-by');
app.set('trust proxy', true); // Railway passe par un proxy : protocole et domaine d'origine dans X-Forwarded-*

// Vérification de santé Railway (appel interne direct, avant toute redirection)
app.get('/health', (req, res) => res.status(200).send('ok'));

// https + www (en ligne seulement : le proxy Railway indique le protocole d'origine)
app.use((req, res, next) => {
  const viaHttp = req.get('x-forwarded-proto') === 'http';
  if (req.hostname === DOMAINE || viaHttp) {
    const hote = req.hostname === DOMAINE ? `www.${DOMAINE}` : req.hostname;
    return res.redirect(301, `https://${hote}${req.originalUrl}`);
  }
  next();
});

// Formulaires
app.post('/api/contact', express.json({ limit: '20kb' }), contact);
app.all('/api/contact', contact); // autres méthodes -> 405 renvoyé par le gestionnaire

// Adresses propres : /index.html -> /, /prestations.html -> /prestations (la query string est conservée)
app.get(/^\/(index|prestations|contact|revendeurs|revendeur|mentions-legales|confidentialite)\.html$/, (req, res) => {
  const page = req.params[0] === 'index' ? '/' : `/${req.params[0]}`;
  const query = req.originalUrl.slice(req.path.length);
  res.redirect(301, page + query);
});

// Pages
app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));
for (const page of PAGES) {
  app.get(`/${page}`, (req, res) => res.sendFile(path.join(ROOT, `${page}.html`)));
}

// Fiches revendeurs : une vraie page par revendeur, complète dans le HTML envoyé (lisible par Google)
const GABARIT_FICHE = fs.readFileSync(path.join(ROOT, 'revendeur.html'), 'utf8');

function pageFiche(r) {
  const { esc } = fiches;
  const ville = fiches.villeMiseEnAvant(r);
  const url = SITE + fiches.ficheUrl(r);
  const titre = `${r.nom} - ${ville} | Revendeur Nautea Piscine`;
  const description = `${r.nom}, revendeur Nautea Piscine ${ville === r.ville ? `à ${r.ville}` : `près de ${ville}, à ${r.ville}`} : piscines en kit et prêtes à plonger, adresse, plan d'accès et demande de devis.`;
  const image = SITE + (r.photo || '/images/hero-pool.jpg');
  const donnees = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: r.nom,
    url,
    image,
    ...(r.logo ? { logo: SITE + r.logo } : {}),
    ...(r.telephone ? { telephone: r.telephone } : {}),
    ...(r.email ? { email: r.email } : {}),
    address: { '@type': 'PostalAddress', ...(r.adresse ? { streetAddress: r.adresse } : {}), postalCode: r.codePostal, addressLocality: r.ville, addressCountry: 'FR' },
    ...(r.site ? { sameAs: [fiches.siteHref(r.site)] } : {}),
  };
  const seo = [
    `<link rel="canonical" href="${esc(url)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Nautea Piscine">',
    '<meta property="og:locale" content="fr_FR">',
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:title" content="${esc(titre)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<script type="application/ld+json">${JSON.stringify(donnees).replace(/</g, '\\u003c')}</script>`,
  ].map((l) => '  ' + l).join('\n');
  const valeurs = { titre: esc(titre), description: esc(description), seo, fiche: fiches.ficheHtml(r), slug: esc(r.slug), ville: esc(r.ville) };
  return GABARIT_FICHE.replace(/\{\{(\w+)\}\}/g, (m, cle) => valeurs[cle] ?? m);
}

app.get('/revendeurs/:slug', (req, res, next) => {
  const slug = req.params.slug;
  const r = REVENDEURS.find((x) => x.slug === slug);
  if (r) return res.type('html').send(pageFiche(r));
  const renomme = REVENDEURS.find((x) => (x.anciensSlugs || []).includes(slug));
  if (renomme) return res.redirect(301, fiches.ficheUrl(renomme));
  next(); // revendeur inconnu -> 404
});

// Ancienne adresse des fiches (/revendeur#slug) : le # n'arrive jamais au serveur, la redirection se fait dans le navigateur
app.get('/revendeur', (req, res) => {
  res.type('html').send(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="robots" content="noindex, follow"><title>Revendeur - Nautea Piscine</title>
<script>location.replace(location.hash.length > 1 ? '/revendeurs/' + encodeURIComponent(decodeURIComponent(location.hash.slice(1))) : '/revendeurs');</script>
</head><body><p><a href="/revendeurs">Voir tous les revendeurs Nautea Piscine</a></p></body></html>`);
});

// Sitemap : pages du fichier sitemap.xml + une ligne par fiche revendeur
app.get('/sitemap.xml', (req, res) => {
  const lignes = REVENDEURS.map((r) => `  <url><loc>${fiches.esc(SITE + fiches.ficheUrl(r))}</loc></url>\n`).join('');
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').replace('</urlset>', lignes + '</urlset>');
  res.type('application/xml').send(xml);
});

// Fichiers statiques publics (rien d'autre du projet n'est exposé)
const statique = { maxAge: '1d', fallthrough: true, index: false };
for (const dossier of ['css', 'js', 'images']) {
  app.use(`/${dossier}`, express.static(path.join(ROOT, dossier), statique));
}
// Police : fichier qui ne change jamais, mis en cache 1 an
app.use('/fonts', express.static(path.join(ROOT, 'fonts'), { ...statique, maxAge: '365d', immutable: true }));
for (const fichier of FICHIERS_RACINE) {
  app.get(`/${fichier}`, (req, res) => res.sendFile(path.join(ROOT, fichier), { maxAge: fichier.endsWith('.png') || fichier.endsWith('.svg') ? '7d' : '1d' }));
}

// Introuvable : vraie erreur 404 (pas de redirection vers l'accueil, que Google traiterait en « soft 404 »)
app.use((req, res) => {
  if (path.extname(req.path)) return res.status(404).send('Fichier introuvable');
  res.status(404).sendFile(path.join(ROOT, '404.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Nautea Piscine : http://localhost:${port}`));
