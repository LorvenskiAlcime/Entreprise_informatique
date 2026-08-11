// Module central pour tous les appels à l'API backend
const API_BASE = '/api';

function obtenirToken() {
  return localStorage.getItem('token');
}

function obtenirUtilisateur() {
  const data = localStorage.getItem('utilisateur');
  return data ? JSON.parse(data) : null;
}

function estConnecte() {
  return !!obtenirToken();
}

function estAdmin() {
  const u = obtenirUtilisateur();
  return u && u.role === 'admin';
}

function deconnecter() {
  localStorage.removeItem('token');
  localStorage.removeItem('utilisateur');
  window.location.href = '/signin';
}

async function appelApi(chemin, { method = 'GET', body = null, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && obtenirToken()) {
    headers['Authorization'] = `Bearer ${obtenirToken()}`;
  }

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const reponse = await fetch(`${API_BASE}${chemin}`, options);
  const data = await reponse.json().catch(() => ({}));

  if (!reponse.ok) {
    throw new Error(data.message || `Erreur ${reponse.status}`);
  }
  return data;
}

// Raccourcis
const api = {
  get: (chemin, auth = true) => appelApi(chemin, { method: 'GET', auth }),
  post: (chemin, body, auth = true) => appelApi(chemin, { method: 'POST', body, auth }),
  put: (chemin, body, auth = true) => appelApi(chemin, { method: 'PUT', body, auth }),
  delete: (chemin, auth = true) => appelApi(chemin, { method: 'DELETE', auth })
};
