// Mesure d'audience Google Analytics, chargée uniquement après accord du visiteur
// Identifiant de mesure de la propriété GA4 clb-webdesign.fr.
// S'il est vidé, aucun bandeau ne s'affiche et rien n'est chargé.
(function () {
    var GA_ID = 'G-TYCRZDJQHQ';
    var CLE = 'clb-consentement';
    var DUREE_JOURS = 180; // le choix est redemandé après 6 mois

    if (!GA_ID) return;

    function lireChoix() {
        try {
            var c = JSON.parse(localStorage.getItem(CLE));
            if (!c) return null;
            if (Date.now() - c.date > DUREE_JOURS * 86400000) return null;
            return c.valeur;
        } catch (e) {
            return null;
        }
    }

    function enregistrer(valeur) {
        try {
            localStorage.setItem(CLE, JSON.stringify({ valeur: valeur, date: Date.now() }));
        } catch (e) {}
    }

    function chargerAnalytics() {
        if (window.clbGaCharge) return;
        window.clbGaCharge = true;
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        document.head.appendChild(s);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', GA_ID, { anonymize_ip: true });
    }

    // En cas de refus après un accord : efface les cookies Google Analytics déjà déposés
    function supprimerCookiesGa() {
        window['ga-disable-' + GA_ID] = true;
        var domaines = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
        document.cookie.split(';').forEach(function (c) {
            var nom = c.split('=')[0].trim();
            if (nom.indexOf('_ga') !== 0) return;
            domaines.forEach(function (d) {
                document.cookie = nom + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
            });
        });
    }

    function afficherBandeau() {
        if (document.getElementById('cookie-banner')) return;
        var b = document.createElement('div');
        b.id = 'cookie-banner';
        b.setAttribute('role', 'dialog');
        b.setAttribute('aria-label', 'Choix des cookies de mesure d\'audience');
        b.innerHTML =
            '<p>J\'utilise Google Analytics pour savoir combien de personnes visitent le site et quelles pages les intéressent. ' +
            'Ces cookies ne sont déposés qu\'avec votre accord. <a href="/mentions-legales#cookies">En savoir plus</a></p>' +
            '<div class="cookie-actions">' +
            '<button type="button" class="cookie-refuser">Refuser</button>' +
            '<button type="button" class="cookie-accepter">Accepter</button>' +
            '</div>';
        document.body.appendChild(b);
        b.querySelector('.cookie-accepter').addEventListener('click', function () {
            enregistrer('oui');
            chargerAnalytics();
            b.remove();
        });
        b.querySelector('.cookie-refuser').addEventListener('click', function () {
            enregistrer('non');
            supprimerCookiesGa();
            b.remove();
        });
    }

    // Lien « Gérer les cookies » (pied de page) : rouvre le bandeau
    document.addEventListener('click', function (e) {
        var lien = e.target.closest('[data-cookie-reglages]');
        if (lien) {
            e.preventDefault();
            afficherBandeau();
        }
    });

    // Suivi des contacts (leads) : envoyé à Google Analytics seulement si le visiteur a accepté
    // clic_telephone, clic_email : liens tel: et mailto:
    // clic_devis : boutons et liens vers la page Contact (hors menu et pied de page)
    // clic_rdv : boutons « Réserver un échange de 15 min » (page de réservation Google Agenda)
    document.addEventListener('click', function (e) {
        if (!window.gtag) return;
        var lien = e.target.closest('a[href]');
        if (!lien) return;
        var href = lien.getAttribute('href');
        var infos = {
            page: location.pathname,
            texte: (lien.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80)
        };
        if (href.indexOf('tel:') === 0) {
            window.gtag('event', 'clic_telephone', infos);
        } else if (href.indexOf('mailto:') === 0) {
            window.gtag('event', 'clic_email', infos);
        } else if (href.indexOf('calendar.app.google') !== -1) {
            window.gtag('event', 'clic_rdv', infos);
        } else if (/^\/contact(\.html)?(#.*)?$/.test(href) && !lien.closest('header, .footer-links')) {
            window.gtag('event', 'clic_devis', infos);
        }
    });

    var choix = lireChoix();
    if (choix === 'oui') {
        chargerAnalytics();
    } else if (choix === null) {
        afficherBandeau();
    }
})();
