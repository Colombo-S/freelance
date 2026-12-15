// Prise de rendez-vous dans le site (12/2026) : les liens vers la page de réservation
// Google Agenda ouvrent une fenêtre sur la page, avec l'agenda intégré.
// Sans script, le lien d'origine ouvre la page Google Agenda dans un nouvel onglet.
(function () {
    var AGENDA = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0sZNTx94CEh5H0qSgEIkHz4ma_6ocEwSDwHH-JTgNkkaiJXeoBllU5LIr3KGvBITw0YSPKlt2Y?gv=true';
    var LIEN = 'https://calendar.app.google/ZoJ1LiPVA2Q6jGC68';
    var fenetre = null;
    var declencheur = null;

    function creer() {
        fenetre = document.createElement('dialog');
        fenetre.className = 'rdv-modal';
        fenetre.setAttribute('aria-labelledby', 'rdv-modal-titre');
        fenetre.innerHTML =
            '<div class="rdv-modal-tete">' +
                '<div>' +
                    '<p class="rdv-modal-titre" id="rdv-modal-titre">Réserver un échange de 15 min</p>' +
                    '<p class="rdv-modal-sous">En visio ou par téléphone, au choix. Gratuit et sans engagement.</p>' +
                '</div>' +
                '<button type="button" class="rdv-modal-fermer" aria-label="Fermer la fenêtre de réservation">' +
                    '<i class="fa-solid fa-xmark" aria-hidden="true"></i>' +
                '</button>' +
            '</div>' +
            '<div class="rdv-modal-corps">' +
                '<p class="rdv-modal-charge">Chargement de l\'agenda…</p>' +
            '</div>' +
            '<p class="rdv-modal-pied">Agenda fourni par Google Agenda. Un souci d\'affichage ? ' +
                '<a href="' + LIEN + '" target="_blank" rel="noopener">Ouvrir l\'agenda dans un nouvel onglet</a></p>';
        document.body.appendChild(fenetre);

        fenetre.querySelector('.rdv-modal-fermer').addEventListener('click', fermer);
        // Clic sur le fond sombre : ferme
        fenetre.addEventListener('click', function (e) {
            if (e.target === fenetre) fermer();
        });
        fenetre.addEventListener('close', function () {
            document.documentElement.classList.remove('rdv-ouvert');
            if (declencheur) declencheur.focus();
        });
    }

    function ouvrir(lien) {
        if (!fenetre) creer();
        declencheur = lien;
        var corps = fenetre.querySelector('.rdv-modal-corps');
        // L'agenda Google n'est chargé qu'au premier clic
        if (!corps.querySelector('iframe')) {
            var cadre = document.createElement('iframe');
            cadre.src = AGENDA;
            cadre.title = 'Agenda de réservation, échange de 15 minutes';
            cadre.addEventListener('load', function () { corps.classList.add('is-pret'); });
            corps.appendChild(cadre);
        }
        document.documentElement.classList.add('rdv-ouvert');
        fenetre.showModal();
    }

    function fermer() {
        if (fenetre && fenetre.open) fenetre.close();
    }

    if (typeof HTMLDialogElement !== 'function') return;

    document.addEventListener('click', function (e) {
        var lien = e.target.closest('a[href*="calendar.app.google"]');
        if (!lien || lien.closest('.rdv-modal')) return;
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        ouvrir(lien);
    });
})();
