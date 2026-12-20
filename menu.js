// Menu burger (mobile) : ouvre et ferme la navigation de l'en-tête
(function () {
    var header = document.querySelector('header');
    var bouton = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!header || !bouton || !nav) return;

    function fermer() {
        header.classList.remove('nav-open');
        bouton.setAttribute('aria-expanded', 'false');
        bouton.setAttribute('aria-label', 'Ouvrir le menu');
    }

    function ouvrir() {
        header.classList.add('nav-open');
        bouton.setAttribute('aria-expanded', 'true');
        bouton.setAttribute('aria-label', 'Fermer le menu');
    }

    bouton.addEventListener('click', function () {
        if (header.classList.contains('nav-open')) {
            fermer();
        } else {
            ouvrir();
        }
    });

    // Ferme le menu quand on choisit une page
    nav.querySelectorAll('a').forEach(function (lien) {
        lien.addEventListener('click', fermer);
    });

    // Ferme le menu avec la touche Échap
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && header.classList.contains('nav-open')) {
            fermer();
            bouton.focus();
        }
    });

    // Ferme le menu en cliquant en dehors
    document.addEventListener('click', function (e) {
        if (header.classList.contains('nav-open') && !header.contains(e.target)) {
            fermer();
        }
    });

    // Remet le menu à zéro si on repasse en affichage ordinateur
    window.addEventListener('resize', function () {
        if (window.innerWidth > 768) fermer();
    });
})();

// Sous-menu « Services » : s'ouvre au survol (ordinateur), au clic et au clavier
(function () {
    var bloc = document.querySelector('.nav-services');
    if (!bloc) return;
    var bouton = bloc.querySelector('.nav-sous-btn');

    function fermer() {
        bloc.classList.remove('is-open');
        bouton.setAttribute('aria-expanded', 'false');
    }

    bouton.addEventListener('click', function (e) {
        e.stopPropagation();
        var ouvert = bloc.classList.toggle('is-open');
        bouton.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && bloc.classList.contains('is-open')) {
            fermer();
            bouton.focus();
        }
    });

    document.addEventListener('click', function (e) {
        if (!bloc.contains(e.target)) fermer();
    });

    bloc.addEventListener('focusout', function (e) {
        if (!bloc.contains(e.relatedTarget)) fermer();
    });
})();
