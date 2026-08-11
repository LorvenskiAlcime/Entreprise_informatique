// Injection de la barre de navigation et du footer communs à toutes les pages
function construireNavbar(pageActive) {
  const connecte = typeof estConnecte === 'function' && estConnecte();
  const admin = typeof estAdmin === 'function' && estAdmin();

  const lienCompte = connecte
    ? `<li class="nav-item"><a class="nav-link" href="${admin ? '/admin-dashboard' : '/client-dashboard'}">Mon compte</a></li>
       <li class="nav-item"><a class="nav-link" href="#" onclick="deconnecter(); return false;">Déconnexion</a></li>`
    : `<li class="nav-item"><a class="nav-link ${pageActive === 'signin' ? 'active' : ''}" href="/signin">Sign In</a></li>`;

  return `
  <nav class="navbar navbar-expand-lg navbar-custom sticky-top py-3">
    <div class="container">
      <a class="navbar-brand d-flex align-items-center gap-2" href="/">
        <i class="bi bi-code-slash" style="color:var(--violet)"></i> TechSolutions
      </a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navMenu">
        <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
          <li class="nav-item"><a class="nav-link ${pageActive === 'home' ? 'active' : ''}" href="/">Home</a></li>
          <li class="nav-item"><a class="nav-link ${pageActive === 'about' ? 'active' : ''}" href="/about">About</a></li>
          <li class="nav-item"><a class="nav-link ${pageActive === 'pricing' ? 'active' : ''}" href="/pricing">Pricing</a></li>
          <li class="nav-item"><a class="nav-link ${pageActive === 'contact' ? 'active' : ''}" href="/contact">Contact</a></li>
          ${lienCompte}
          <li class="nav-item ms-lg-2">
            <button id="bouton-theme" onclick="basculerTheme()" title="Basculer le mode sombre">
              <i class="bi bi-moon-stars"></i>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </nav>`;
}

function construireFooter() {
  return `
  <footer class="py-5 mt-5">
    <div class="container">
      <div class="row g-4">
        <div class="col-md-4">
          <h5 class="d-flex align-items-center gap-2"><i class="bi bi-code-slash" style="color:var(--violet)"></i> TechSolutions</h5>
          <p class="mb-0" style="color:rgba(255,255,255,0.65)">Votre partenaire de confiance en solutions informatiques : développement, bases de données et sécurité.</p>
        </div>
        <div class="col-md-4">
          <h6>Liens rapides</h6>
          <ul class="list-unstyled">
            <li class="mb-1"><a href="/about" class="text-decoration-none">À propos</a></li>
            <li class="mb-1"><a href="/pricing" class="text-decoration-none">Nos services</a></li>
            <li class="mb-1"><a href="/contact" class="text-decoration-none">Contact</a></li>
          </ul>
        </div>
        <div class="col-md-4">
          <h6>Contact</h6>
          <p class="mb-1"><i class="bi bi-envelope"></i> contact@techsolutions.com</p>
          <p><i class="bi bi-telephone"></i> +509 0000-0000</p>
        </div>
      </div>
      <hr style="border-color:rgba(255,255,255,0.15)">
      <p class="text-center mb-0" style="color:rgba(255,255,255,0.5)">© 2026 TechSolutions. Tous droits réservés.</p>
    </div>
  </footer>`;
}

function basculerTheme() {
  const actuel = document.documentElement.getAttribute('data-theme');
  const nouveau = actuel === 'sombre' ? 'clair' : 'sombre';
  document.documentElement.setAttribute('data-theme', nouveau === 'sombre' ? 'sombre' : '');
  localStorage.setItem('theme', nouveau);
}

function initTheme() {
  const theme = localStorage.getItem('theme');
  if (theme === 'sombre') document.documentElement.setAttribute('data-theme', 'sombre');
}

function injecterCommun(pageActive) {
  document.getElementById('navbar-container').innerHTML = construireNavbar(pageActive);
  document.getElementById('footer-container').innerHTML = construireFooter();
  initTheme();
  injecterBulleFlottante();
}

function injecterBulleFlottante() {
  const bulle = document.createElement('button');
  bulle.className = 'bulle-flottante';
  bulle.innerHTML = '<i class="bi bi-arrow-up"></i>';
  bulle.title = 'Retour en haut';
  bulle.style.display = 'none';
  bulle.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(bulle);
  window.addEventListener('scroll', () => {
    bulle.style.display = window.scrollY > 400 ? 'flex' : 'none';
  });
}
