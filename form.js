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
            afficher('Merci, votre demande est bien envoyée. Je vous réponds très vite.', 'ok');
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
