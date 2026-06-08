async function cargarClientes() {
  const buscar = document.getElementById('buscarCliente').value.trim();
  const params = new URLSearchParams();
  if (buscar) params.set('buscar', buscar);
  try {
    const clientes = await apiFetch('/clientes?' + params.toString());
    renderTablaClientes(clientes);
  } catch (e) {
    toast(e.message, true);
  }
}

function renderTablaClientes(clientes) {
  const cont = document.getElementById('tablaClientes');
  if (!clientes.length) {
    cont.innerHTML = '<div class="empty">No hay clientes registrados.</div>';
    return;
  }
  cont.innerHTML = `
    <table class="table-c">
      <thead><tr><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>Dirección</th><th class="text-right">Acciones</th></tr></thead>
      <tbody>
        ${clientes.map((c) => `
          <tr>
            <td><strong>${escapeHtml(c.nombre)}</strong></td>
            <td>${escapeHtml(c.email || '—')}</td>
            <td>${escapeHtml(c.telefono || '—')}</td>
            <td>${escapeHtml(c.direccion || '—')}</td>
            <td class="text-right">
              <button class="btn-c btn-ghost btn-sm" onclick='abrirModalCliente(${JSON.stringify(c)})'>Editar</button>
              <button class="btn-c btn-danger-c btn-sm" onclick="eliminarCliente('${c._id}', '${escapeAttr(c.nombre)}')">Eliminar</button>
            </td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function abrirModalCliente(c = null) {
  const editar = !!c;
  abrirModal({
    titulo: editar ? 'Editar cliente' : 'Registrar cliente',
    textoGuardar: editar ? 'Actualizar' : 'Registrar',
    cuerpo: `
      <div class="field"><label>Nombre</label><input id="cNombre" value="${editar ? escapeAttr(c.nombre) : ''}" /></div>
      <div class="row-2">
        <div class="field"><label>Correo</label><input id="cEmail" value="${editar ? escapeAttr(c.email || '') : ''}" /></div>
        <div class="field"><label>Teléfono</label><input id="cTel" value="${editar ? escapeAttr(c.telefono || '') : ''}" /></div>
      </div>
      <div class="field"><label>Dirección</label><input id="cDir" value="${editar ? escapeAttr(c.direccion || '') : ''}" /></div>`,
    onGuardar: async () => {
      const body = {
        nombre: val('cNombre'),
        email: val('cEmail'),
        telefono: val('cTel'),
        direccion: val('cDir'),
      };
      if (!body.nombre) return toast('El nombre es obligatorio.', true);
      try {
        if (editar) await apiFetch('/clientes/' + c._id, { method: 'PUT', body: JSON.stringify(body) });
        else await apiFetch('/clientes', { method: 'POST', body: JSON.stringify(body) });
        cerrarModal();
        toast(editar ? 'Cliente actualizado.' : 'Cliente registrado.');
        cargarClientes();
      } catch (e) {
        toast(e.message, true);
      }
    },
  });
}

async function eliminarCliente(id, nombre) {
  if (!confirm(`¿Eliminar a "${nombre}"?`)) return;
  try {
    await apiFetch('/clientes/' + id, { method: 'DELETE' });
    toast('Cliente eliminado.');
    cargarClientes();
  } catch (e) {
    toast(e.message, true);
  }
}
