// Animations du site (12/2026) : apparitions, méthode, galerie, en-tête, boutons.
// Tout est coupé si la personne a réduit les animations sur son appareil.
(function () {
    var html = document.documentElement;
    var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var souris = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // En-tête qui se compacte au défilement
    var header = document.querySelector('body > header');
    if (header) {
        var majHeader = function () {
            header.classList.toggle('is-compact', window.scrollY > 40);
            html.style.setProperty('--hh', header.offsetHeight + 'px');
        };
        window.addEventListener('scroll', majHeader, { passive: true });
        window.addEventListener('resize', majHeader);
        majHeader();
    }

    if (reduit || !('IntersectionObserver' in window)) return;

    // Apparitions au défilement
    var cibles = document.querySelectorAll(
        'main section > h2, main section > .intro-text, .offre-card, .inclus-item, ' +
        '.timeline-item, .presta-choice-item, .local-faq-item, .hub-card, .process-step, ' +
        '#about-values .value-item, .real-block, .about-cta-text'
    );
    var compteur = function (el) {
        var final = el.textContent;
        var n = parseInt(final.replace(/\D/g, ''), 10);
        if (!n || !/€/.test(final)) return;
        var t0 = performance.now();
        var tick = function (t) {
            var k = Math.min(1, (t - t0) / 1100);
            var v = Math.round(n * (1 - Math.pow(1 - k, 3)));
            el.textContent = k < 1 ? v.toLocaleString('fr-FR') + ' €' : final;
            if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };
    var voir = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (e) {
            if (!e.isIntersecting) return;
            e.target.classList.add('is-in');
            var prix = e.target.querySelector('.offre-price');
            if (prix) setTimeout(function () { compteur(prix); }, 150);
            voir.unobserve(e.target);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    cibles.forEach(function (el) {
        var freres = Array.prototype.filter.call(el.parentNode.children, function (f) {
            return f.tagName === el.tagName && f.className === el.className;
        });
        var rang = Math.min(freres.indexOf(el), 3);
        if (rang > 0) el.style.transitionDelay = (rang * 0.1) + 's';
        el.classList.add('rv');
        voir.observe(el);
    });

    // Méthode : chaque étape allume sa strate du logo
    var etapes = document.querySelectorAll('#home-method [data-s]:not(path)');
    var strates = document.querySelectorAll('#home-method .method-laby path');
    if (etapes.length && strates.length) {
        html.classList.add('method-anim');
        var etapeObs = new IntersectionObserver(function (entrees) {
            entrees.forEach(function (e) {
                if (!e.isIntersecting) return;
                var n = +e.target.dataset.s;
                etapes.forEach(function (x) { x.classList.toggle('is-on', +x.dataset.s === n); });
                strates.forEach(function (p) { p.classList.toggle('is-on', +p.dataset.s <= n); });
            });
        }, { rootMargin: '-45% 0px -45% 0px' });
        etapes.forEach(function (x) { etapeObs.observe(x); });
    }

    // Accueil : le motif losange suit la souris
    var hero = document.getElementById('home-hero');
    if (hero && souris) {
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    }

    // Réalisations : inclinaison sous la souris et flèches
    if (souris) {
        document.querySelectorAll('.hub-card').forEach(function (c) {
            c.addEventListener('pointermove', function (e) {
                var r = c.getBoundingClientRect();
                var x = (e.clientX - r.left) / r.width - 0.5;
                var y = (e.clientY - r.top) / r.height - 0.5;
                c.style.transform = 'perspective(900px) translateY(-6px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg)';
            });
            c.addEventListener('pointerleave', function () { c.style.transform = ''; });
        });
    }
    var rail = document.getElementById('hub-grid');
    var prec = document.getElementById('hub-prev');
    var suiv = document.getElementById('hub-next');
    if (rail && prec && suiv) {
        var pas = function (d) {
            var c = rail.querySelector('.hub-card');
            rail.scrollBy({ left: d * (c.offsetWidth + 20), behavior: 'smooth' });
        };
        prec.addEventListener('click', function () { pas(-1); });
        suiv.addEventListener('click', function () { pas(1); });
    }

    // Boutons magnétiques (ordinateur uniquement)
    if (souris) {
        document.querySelectorAll('.hero-cta, .offre-btn--primary').forEach(function (b) {
            b.addEventListener('pointermove', function (e) {
                var r = b.getBoundingClientRect();
                b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.2) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px)';
            });
            b.addEventListener('pointerleave', function () { b.style.transform = ''; });
        });
    }
})();
