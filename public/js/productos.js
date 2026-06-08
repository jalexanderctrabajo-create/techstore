async function cargarProductos() {
  const buscar = document.getElementById('buscarProducto').value.trim();
  const soloBajo = document.getElementById('filtroStockBajo').checked;
  const params = new URLSearchParams();
  if (buscar) params.set('buscar', buscar);
  if (soloBajo) params.set('stockBajo', 'true');

  try {
    const productos = await apiFetch('/productos?' + params.toString());
    renderTablaProductos(productos);
  } catch (e) {
    toast(e.message, true);
  }
}

function renderTablaProductos(productos) {
  const cont = document.getElementById('tablaProductos');
  if (!productos.length) {
    cont.innerHTML = '<div class="empty">No hay productos que mostrar.</div>';
    return;
  }
  cont.innerHTML = `
    <table class="table-c">
      <thead><tr>
        <th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th class="text-right">Acciones</th>
      </tr></thead>
      <tbody>
        ${productos.map((p) => `
          <tr>
            <td><strong>${escapeHtml(p.nombre)}</strong><br><small class="text-muted-c">${escapeHtml(p.descripcion || '')}</small></td>
            <td><span class="badge-c badge-cat">${escapeHtml(p.categoria)}</span></td>
            <td>${dinero(p.precio)}</td>
            <td><span class="badge-c ${p.stock < 5 ? 'badge-low' : 'badge-ok'}">${p.stock} u.</span></td>
            <td class="text-right">
              <button class="btn-c btn-ghost btn-sm" onclick='abrirModalProducto(${JSON.stringify(p)})'>Editar</button>
              <button class="btn-c btn-danger-c btn-sm" onclick="eliminarProducto('${p._id}', '${escapeAttr(p.nombre)}')">Eliminar</button>
            </td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function abrirModalProducto(p = null) {
  const editar = !!p;
  abrirModal({
    titulo: editar ? 'Editar producto' : 'Nuevo producto',
    textoGuardar: editar ? 'Actualizar' : 'Registrar',
    cuerpo: `
      <div class="field"><label>Nombre</label><input id="pNombre" value="${editar ? escapeAttr(p.nombre) : ''}" /></div>
      <div class="field"><label>Descripción</label><input id="pDesc" value="${editar ? escapeAttr(p.descripcion || '') : ''}" /></div>
      <div class="row-2">
        <div class="field"><label>Categoría</label><input id="pCat" value="${editar ? escapeAttr(p.categoria) : 'General'}" /></div>
        <div class="field"><label>Precio</label><input type="number" id="pPrecio" value="${editar ? p.precio : ''}" min="0" step="0.01" /></div>
      </div>
      <div class="field"><label>Stock</label><input type="number" id="pStock" value="${editar ? p.stock : 0}" min="0" /></div>`,
    onGuardar: async () => {
      const body = {
        nombre: val('pNombre'),
        descripcion: val('pDesc'),
        categoria: val('pCat') || 'General',
        precio: Number(val('pPrecio')),
        stock: Number(val('pStock')),
      };
      if (!body.nombre || isNaN(body.precio)) return toast('Nombre y precio son obligatorios.', true);
      try {
        if (editar) await apiFetch('/productos/' + p._id, { method: 'PUT', body: JSON.stringify(body) });
        else await apiFetch('/productos', { method: 'POST', body: JSON.stringify(body) });
        cerrarModal();
        toast(editar ? 'Producto actualizado.' : 'Producto registrado.');
        cargarProductos();
      } catch (e) {
        toast(e.message, true);
      }
    },
  });
}

async function eliminarProducto(id, nombre) {
  if (!confirm(`¿Eliminar "${nombre}"?`)) return;
  try {
    await apiFetch('/productos/' + id, { method: 'DELETE' });
    toast('Producto eliminado.');
    cargarProductos();
  } catch (e) {
    toast(e.message, true);
  }
}

// Helpers compartidos
function val(id) { return document.getElementById(id).value.trim(); }
function escapeHtml(s) { return String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
function escapeAttr(s) { return String(s ?? '').replace(/'/g, '&#39;').replace(/"/g, '&quot;'); }
