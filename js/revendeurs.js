// Nautea Piscine - Pages "Nos revendeurs" (liste) et fiches revendeurs, générées depuis js/revendeurs-data.js
// Chargé par le navigateur (liste, galerie) et par server.js, qui génère chaque fiche à l'adresse /revendeurs/<slug>.
(() => {
  const NAVIGATEUR = typeof window !== 'undefined';
  const REVENDEURS = NAVIGATEUR ? (window.NAUTEA_REVENDEURS || []) : require('./revendeurs-data.js');

  const DEPARTEMENTS = {
    '09': 'Ariège', '11': 'Aude', '12': 'Aveyron', '16': 'Charente', '17': 'Charente-Maritime',
    '19': 'Corrèze', '24': 'Dordogne', '31': 'Haute-Garonne', '32': 'Gers', '33': 'Gironde',
    '40': 'Landes', '46': 'Lot', '47': 'Lot-et-Garonne', '64': 'Pyrénées-Atlantiques',
    '65': 'Hautes-Pyrénées', '79': 'Deux-Sèvres', '81': 'Tarn', '82': 'Tarn-et-Garonne', '87': 'Haute-Vienne',
  };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const departement = (r) => {
    const code = String(r.codePostal || '').slice(0, 2);
    return code ? `${code}${DEPARTEMENTS[code] ? ' · ' + DEPARTEMENTS[code] : ''}` : '';
  };
  const villeComplete = (r) => [r.codePostal, r.ville].filter(Boolean).join(' ');
  const adresseComplete = (r) => [r.adresse, villeComplete(r), 'France'].filter(Boolean).join(', ');
  const telHref = (t) => 'tel:' + String(t).replace(/[^\d+]/g, '');
  const siteHref = (s) => (/^https?:\/\//.test(s) ? s : 'https://' + s);
  const ficheUrl = (r) => `/revendeurs/${encodeURIComponent(r.slug)}`;
  const villeMiseEnAvant = (r) => r.villeAffichee || r.ville;

  const ICONS = {
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v8h14v-8"/><path d="M10 21v-5h4v5"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  };
  const icon = (name, cls = 'w-5 h-5') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls} shrink-0" aria-hidden="true">${ICONS[name]}</svg>`;

  // Photo de la devanture, ou visuel turquoise par défaut
  const visuel = (r, cls) => r.photo
    ? `<img src="${esc(r.photo)}" alt="${esc(r.photoAlt || `Devanture de ${r.nom} à ${r.ville}`)}" class="${cls} object-cover">`
    : `<div class="${cls} bg-water flex flex-col items-center justify-center gap-2 text-white/85">${icon('store', 'w-12 h-12')}<span class="text-sm font-medium tracking-wide">Photo de la devanture à venir</span></div>`;

  const badgeExemple = (r) => r.exemple
    ? '<span class="bg-nautea-deep text-white text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full">Exemple</span>'
    : '';

  // ---------- Liste ----------
  function carte(r) {
    const dep = departement(r);
    return `
      <a href="${ficheUrl(r)}" class="group flex flex-col bg-white rounded overflow-hidden shadow-xl shadow-nautea-deep/10 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-t-4 border-nautea-teal">
        <div class="relative aspect-[4/3] overflow-hidden">
          ${visuel(r, 'w-full h-full group-hover:scale-105 transition-transform duration-300')}
          <div class="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
            ${dep ? `<span class="bg-white/95 text-nautea-deep text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full shadow">${esc(dep)}</span>` : '<span></span>'}
            ${badgeExemple(r)}
          </div>
        </div>
        <div class="p-6 flex flex-col flex-grow">
          <p class="text-nautea-teal text-sm font-semibold uppercase tracking-wide">${esc(r.villeAffichee || r.ville)}</p>
          <h2 class="text-xl font-bold text-nautea-deep mt-1 mb-4">${esc(r.nom)}</h2>
          <ul class="space-y-2 text-sm text-nautea-deep/80 mb-6">
            <li class="flex items-start gap-2 text-nautea-teal">${icon('pin', 'w-4 h-4 mt-0.5')}<span class="text-nautea-deep/80">${r.adresse ? esc(r.adresse) + '<br>' : ''}${esc(villeComplete(r))}</span></li>
            ${r.telephone ? `<li class="flex items-center gap-2 text-nautea-teal">${icon('phone', 'w-4 h-4')}<span class="text-nautea-deep/80">${esc(r.telephone)}</span></li>` : ''}
          </ul>
          <span class="mt-auto inline-flex items-center gap-2 text-nautea-teal font-semibold group-hover:gap-3 transition-all">Voir la fiche <span aria-hidden="true">→</span></span>
        </div>
      </a>`;
  }

  function initListe(root) {
    root.querySelector('[data-grille]').innerHTML = REVENDEURS.map(carte).join('');
    root.querySelector('[data-compteur]').textContent = `${REVENDEURS.length} revendeur${REVENDEURS.length > 1 ? 's' : ''}`;
  }

  // ---------- Fiche ----------
  function ligne(ic, label, contenu) {
    return `
      <li class="flex items-start gap-4">
        <span class="w-10 h-10 rounded-full bg-nautea-aqua text-nautea-lagoon flex items-center justify-center">${icon(ic)}</span>
        <div><p class="text-xs font-semibold uppercase tracking-wider text-nautea-teal">${label}</p><div class="text-nautea-deep mt-0.5">${contenu}</div></div>
      </li>`;
  }

  // Galerie facultative (r.galerie) : vignettes, agrandies au clic dans une visionneuse
  function galerie(r) {
    const photos = (r.galerie || []).filter((p) => p && p.src);
    if (!photos.length) return '';
    return `
          <h2 class="text-3xl md:text-4xl font-bold text-nautea-teal mb-6">Galerie photos</h2>
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12 md:mb-16">
            ${photos.map((p, i) => `
            <button type="button" data-galerie-photo="${i}" aria-label="Agrandir la photo ${i + 1}" class="group block aspect-square rounded overflow-hidden shadow-lg shadow-nautea-deep/15 cursor-zoom-in">
              <img src="${esc(p.src)}" alt="${esc(p.alt || `Photo ${i + 1} - ${r.nom}`)}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
            </button>`).join('')}
          </div>
          <dialog data-galerie-visionneuse class="bg-transparent p-0 max-w-[95vw] max-h-[95vh] backdrop:bg-nautea-deep/80">
            <img src="" alt="" class="block max-w-[95vw] max-h-[90vh] w-auto h-auto rounded shadow-2xl cursor-zoom-out">
          </dialog>`;
  }

  function initGalerie(root) {
    const visionneuse = root.querySelector('[data-galerie-visionneuse]');
    if (!visionneuse || !visionneuse.showModal) return;
    const vignettes = [...root.querySelectorAll('[data-galerie-photo] img')];
    const grande = visionneuse.querySelector('img');
    let courante = 0;
    const montrer = (i) => {
      courante = (i + vignettes.length) % vignettes.length;
      grande.src = vignettes[courante].src;
      grande.alt = vignettes[courante].alt;
    };
    vignettes.forEach((v, i) => v.parentElement.addEventListener('click', () => { montrer(i); visionneuse.showModal(); }));
    visionneuse.addEventListener('click', () => visionneuse.close()); // clic n'importe où (ou Échap) : fermer
    visionneuse.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') montrer(courante + 1);
      if (e.key === 'ArrowLeft') montrer(courante - 1);
    });
  }

  // Texte de présentation facultatif (r.presentation), sous la photo
  function presentation(r) {
    const paragraphes = String(r.presentation || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (!paragraphes.length) return '';
    return `
            <div class="mt-8 md:mt-10">
              ${r.presentationTitre ? `<h2 class="text-2xl md:text-3xl font-bold text-nautea-teal mb-4">${esc(r.presentationTitre)}</h2>` : ''}
              ${paragraphes.map((p) => `<p class="text-nautea-deep/80 text-lg leading-relaxed mb-4">${esc(p)}</p>`).join('')}
            </div>`;
  }

  // Contenu complet d'une fiche (inséré par server.js dans revendeur.html)
  function ficheHtml(r) {
    const adresse = adresseComplete(r);
    const mapsQuery = encodeURIComponent(adresse);

    const aCompleter = (champ) => `<span class="italic text-nautea-deep/60">${champ} à compléter</span>`;
    const coords = [
      ligne('pin', 'Adresse', `${r.adresse ? esc(r.adresse) : aCompleter('Adresse')}<br>${esc(villeComplete(r))}`),
      ligne('phone', 'Téléphone', r.telephone ? `<a href="${telHref(r.telephone)}" class="hover:text-nautea-teal transition-colors">${esc(r.telephone)}</a>` : aCompleter('Téléphone')),
      ligne('mail', 'Email', r.email ? `<a href="mailto:${esc(r.email)}" class="hover:text-nautea-teal transition-colors break-all">${esc(r.email)}</a>` : aCompleter('Email')),
      r.site && ligne('globe', 'Site web', `<a href="${esc(siteHref(r.site))}" target="_blank" rel="noopener noreferrer" class="hover:text-nautea-teal transition-colors break-all">${esc(r.site.replace(/^https?:\/\//, ''))}</a>`),
      r.horaires && ligne('clock', 'Horaires', esc(r.horaires).replace(/\n/g, '<br>')),
    ].filter(Boolean).join('');

    return `
      <section class="pt-20 md:pt-28 bg-water">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 text-white">
          <a href="/revendeurs" class="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm font-medium transition-colors">← Tous les revendeurs</a>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <span class="text-white/90 text-sm font-semibold uppercase tracking-widest">${esc(departement(r))}</span>
            ${badgeExemple(r)}
          </div>
          <h1 class="text-4xl md:text-5xl font-bold mt-2 text-shadow-hero">${esc(r.nom)}</h1>
          <p class="text-xl md:text-2xl text-white/90 font-light mt-2">${esc(r.villeAffichee || r.ville)}</p>
        </div>
      </section>

      <section class="py-12 md:py-16 bg-gradient-to-b from-nautea-aqua to-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-10 items-start">
          <div>
            <div class="rounded overflow-hidden shadow-xl shadow-nautea-deep/15">
              ${visuel(r, 'w-full aspect-[4/3]')}
            </div>
            ${presentation(r)}
          </div>
          <div class="bg-white rounded shadow-xl shadow-nautea-deep/10 border-t-4 border-nautea-teal p-6 md:p-8">
            ${r.logo ? `<img src="${esc(r.logo)}" alt="Logo ${esc(r.nom)}" class="h-24 w-auto max-w-full mx-auto mb-6">` : ''}
            <h2 class="text-2xl font-bold text-nautea-deep mb-4">Coordonnées</h2>
            ${r.situation ? `<p class="text-nautea-deep/80 leading-relaxed mb-6 pl-4 border-l-4 border-nautea-aqua">${esc(r.situation)}</p>` : ''}
            <ul class="space-y-5">${coords}</ul>
            <div class="mt-8 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3">
              ${r.telephone ? `<a href="${telHref(r.telephone)}" class="flex-1 inline-flex items-center justify-center gap-2 bg-nautea-lagoon hover:bg-nautea-deep text-white font-semibold px-5 py-3 rounded transition-colors">${icon('phone', 'w-4 h-4')} Appeler</a>` : ''}
              <a href="https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}" target="_blank" rel="noopener noreferrer" class="flex-1 inline-flex items-center justify-center gap-2 border-2 border-nautea-teal text-nautea-lagoon hover:bg-nautea-aqua font-semibold px-5 py-3 rounded transition-colors">${icon('route', 'w-4 h-4')} Itinéraire</a>
            </div>
            <button type="button" data-modal-open="modal-particulier" class="mt-3 w-full inline-flex items-center justify-center gap-2 bg-nautea-deep hover:bg-nautea-lagoon text-white font-semibold px-5 py-3 rounded transition-colors">Demander un devis →</button>
          </div>
        </div>
      </section>

      <section class="pb-16 md:pb-24">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          ${galerie(r)}
          <h2 class="text-3xl md:text-4xl font-bold text-nautea-teal mb-6">Plan d'accès</h2>
          <div class="rounded overflow-hidden shadow-xl shadow-nautea-deep/15 border-4 border-white">
            <iframe src="https://www.google.com/maps?q=${mapsQuery}&output=embed" title="Plan d'accès - ${esc(r.nom)}, ${esc(r.ville)}" class="w-full h-[320px] md:h-[440px] block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>
          <div class="mt-12 bg-water rounded p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <p class="text-2xl md:text-3xl font-bold text-white text-shadow-hero">Un projet piscine ?</p>
              <p class="text-white/90 text-lg mt-1">Demandez votre devis, nous vous mettons en relation avec ce revendeur.</p>
            </div>
            <button type="button" data-modal-open="modal-particulier" class="shrink-0 inline-flex items-center gap-2 bg-white hover:bg-nautea-aqua text-nautea-deep font-semibold px-8 py-4 rounded shadow-lg shadow-nautea-deep/30 hover:-translate-y-0.5 transition-all">Demander un devis →</button>
          </div>
        </div>
      </section>`;
  }

  // Côté serveur : server.js n'utilise que la génération de la fiche
  if (!NAVIGATEUR) {
    module.exports = { ficheHtml, ficheUrl, villeMiseEnAvant, siteHref, esc };
    return;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const liste = document.querySelector('[data-page-revendeurs]');
    const fiche = document.querySelector('[data-page-revendeur]');
    if (liste) initListe(liste);
    if (fiche) initGalerie(fiche);
  });
})();
