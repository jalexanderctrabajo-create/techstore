// ---- Estado global ----
const API = '/api';
const Store = {
  get token() { return localStorage.getItem('ts_token'); },
  set token(v) { v ? localStorage.setItem('ts_token', v) : localStorage.removeItem('ts_token'); },
  get usuario() { return JSON.parse(localStorage.getItem('ts_user') || 'null'); },
  set usuario(v) { v ? localStorage.setItem('ts_user', JSON.stringify(v)) : localStorage.removeItem('ts_user'); },
};

// ---- Llamada genérica a la API ----
async function apiFetch(ruta, opciones = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opciones.headers || {}) };
  if (Store.token) headers.Authorization = `Bearer ${Store.token}`;

  const res = await fetch(API + ruta, { ...opciones, headers });

  if (res.status === 401 && Store.token) {
    logout();
    throw new Error('Sesión expirada. Vuelve a iniciar sesión.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Error en la solicitud.');
  return data;
}

// ---- Utilidades ----
function dinero(n) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0);
}

function fecha(d) {
  return new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

let toastTimer;
function toast(msg, esError = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = esError ? 'show err' : 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = ''), 3200);
}

// ---- Modal genérico ----
function abrirModal({ titulo, cuerpo, onGuardar, textoGuardar = 'Guardar' }) {
  const cont = document.getElementById('modalContainer');
  cont.innerHTML = `
    <div class="modal-bg" onclick="if(event.target===this) cerrarModal()">
      <div class="modal-c">
        <div class="m-head"><h3>${titulo}</h3><button class="x-close" onclick="cerrarModal()">×</button></div>
        <div class="m-body">${cuerpo}</div>
        <div class="m-foot">
          <button class="btn-c btn-ghost" onclick="cerrarModal()">Cancelar</button>
          <button class="btn-c btn-primary-c" id="modalGuardar">${textoGuardar}</button>
        </div>
      </div>
    </div>`;
  document.getElementById('modalGuardar').onclick = onGuardar;
}
function cerrarModal() {
  document.getElementById('modalContainer').innerHTML = '';
}
