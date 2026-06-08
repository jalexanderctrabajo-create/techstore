function mostrarRegistro() {
  document.getElementById('formLoginWrap').classList.add('hidden');
  document.getElementById('formRegistroWrap').classList.remove('hidden');
}
function mostrarLogin() {
  document.getElementById('formRegistroWrap').classList.add('hidden');
  document.getElementById('formLoginWrap').classList.remove('hidden');
}

async function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) return toast('Ingresa correo y contraseña.', true);

  try {
    const { usuario, token } = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    Store.token = token;
    Store.usuario = usuario;
    entrarApp();
  } catch (e) {
    toast(e.message, true);
  }
}

async function registrar() {
  const nombre = document.getElementById('regNombre').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  if (!nombre || !email || !password) return toast('Completa todos los campos.', true);

  try {
    const { usuario, token } = await apiFetch('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, password }),
    });
    Store.token = token;
    Store.usuario = usuario;
    toast('Cuenta creada correctamente.');
    entrarApp();
  } catch (e) {
    toast(e.message, true);
  }
}

function logout() {
  Store.token = null;
  Store.usuario = null;
  document.getElementById('vistaApp').classList.add('hidden');
  document.getElementById('vistaLogin').classList.remove('hidden');
}

function entrarApp() {
  const u = Store.usuario;
  document.getElementById('userNombre').textContent = u?.nombre || 'Usuario';
  document.getElementById('userRol').textContent = u?.rol || '';
  document.getElementById('vistaLogin').classList.add('hidden');
  document.getElementById('vistaApp').classList.remove('hidden');
  irA('dashboard');
}
