const TITULOS = {
  dashboard: 'Dashboard',
  productos: 'Productos',
  clientes: 'Clientes',
  ventas: 'Nueva venta',
  historial: 'Historial de ventas',
  reportes: 'Reportes',
};

function irA(modulo) {
  // Oculta todas las secciones
  document.querySelectorAll('.content > section').forEach((s) => s.classList.add('hidden'));
  document.getElementById('mod-' + modulo).classList.remove('hidden');

  // Resalta el link activo
  document.querySelectorAll('.nav-link-c').forEach((a) => {
    a.classList.toggle('active', a.dataset.modulo === modulo);
  });

  document.getElementById('tituloModulo').textContent = TITULOS[modulo] || '';
  document.getElementById('sidebar').classList.remove('open');

  // Carga los datos del módulo
  if (modulo === 'dashboard') cargarDashboard();
  if (modulo === 'productos') cargarProductos();
  if (modulo === 'clientes') cargarClientes();
  if (modulo === 'ventas') prepararVenta();
  if (modulo === 'historial') cargarHistorial();
  if (modulo === 'reportes') cargarReportes();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// Permite enviar el login con Enter
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  if (!document.getElementById('vistaLogin').classList.contains('hidden')) {
    if (!document.getElementById('formLoginWrap').classList.contains('hidden')) login();
    else registrar();
  }
});

// Arranque: si ya hay sesión, entra directo
(function init() {
  if (Store.token && Store.usuario) entrarApp();
})();
