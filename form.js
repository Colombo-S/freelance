// Formulaire de demande de devis (page Contact), envoi via Formspree sans quitter la page
(function () {
    var form = document.querySelector('.devis-form form');
    if (!form) return;
    var statut = form.querySelector('.devis-statut');
    var bouton = form.querySelector('.devis-envoyer');

    function afficher(texte, classe) {
        statut.textContent = texte;
        statut.className = 'devis-statut ' + classe;
    }

    // Encart de confirmation affiché après un envoi réussi
    function ouvrirConfirmation() {
        var d = document.getElementById('devis-confirmation');
        if (!d) {
            d = document.createElement('dialog');
            d.id = 'devis-confirmation';
            d.setAttribute('aria-labelledby', 'devis-confirmation-titre');
            d.innerHTML =
                '<i class="fa-solid fa-circle-check" aria-hidden="true"></i>' +
                '<p id="devis-confirmation-titre" class="confirmation-titre">Votre demande est bien envoyée.</p>' +
                '<p>Je vous réponds sous 24 à 48&nbsp;h.<br>À très vite !</p>' +
                '<button type="button" class="devis-envoyer">Fermer</button>';
            document.body.appendChild(d);
            d.querySelector('button').addEventListener('click', function () { d.close(); });
            d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
            d.addEventListener('close', function () { bouton.focus(); });
        }
        if (typeof d.showModal === 'function') {
            d.showModal();
        } else {
            d.setAttribute('open', '');
        }
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        // Vérification des champs obligatoires
        var premierVide = null;
        form.querySelectorAll('[required]').forEach(function (champ) {
            var ok = champ.checkValidity() && champ.value.trim() !== '';
            champ.classList.toggle('champ-erreur', !ok);
            champ.setAttribute('aria-invalid', ok ? 'false' : 'true');
            if (!ok && !premierVide) premierVide = champ;
        });
        if (premierVide) {
            afficher('Merci de remplir les champs marqués d\'une étoile (avec un e-mail valide).', 'erreur');
            premierVide.focus();
            return;
        }

        bouton.disabled = true;
        afficher('Envoi en cours...', '');

        fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { 'Accept': 'application/json' }
        }).then(function (r) {
            if (!r.ok) throw new Error('envoi');
            form.reset();
            afficher('Votre demande est bien envoyée.', 'ok');
            ouvrirConfirmation();
            if (window.gtag) window.gtag('event', 'envoi_formulaire', { formulaire: 'devis' });
        }).catch(function () {
            afficher('L\'envoi n\'a pas fonctionné. Vous pouvez m\'écrire à contact@clb-webdesign.fr ou m\'appeler au 06 36 56 97 15.', 'erreur');
        }).then(function () {
            bouton.disabled = false;
        });
    });

    form.addEventListener('input', function (e) {
        if (e.target.classList.contains('champ-erreur') && e.target.value.trim() !== '') {
            e.target.classList.remove('champ-erreur');
            e.target.setAttribute('aria-invalid', 'false');
        }
    });
})();
