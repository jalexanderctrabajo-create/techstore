async function cargarDashboard() {
  try {
    const r = await apiFetch('/reportes/resumen');
    document.getElementById('kpiGrid').innerHTML = `
      ${kpi('Total vendido', dinero(r.totalVendido), 'amber')}
      ${kpi('Ventas registradas', r.numVentas)}
      ${kpi('Productos', r.numProductos)}
      ${kpi('Stock bajo', r.stockBajo, r.stockBajo > 0 ? 'danger' : '')}`;

    const bajos = await apiFetch('/productos?stockBajo=true');
    const cont = document.getElementById('dashStockBajo');
    cont.innerHTML = bajos.length
      ? `<table class="table-c"><thead><tr><th>Producto</th><th>Categoría</th><th>Stock</th></tr></thead><tbody>
          ${bajos.map((p) => `<tr><td><strong>${escapeHtml(p.nombre)}</strong></td><td><span class="badge-c badge-cat">${escapeHtml(p.categoria)}</span></td><td><span class="badge-c badge-low">${p.stock} u.</span></td></tr>`).join('')}
         </tbody></table>`
      : '<div class="empty">Todo el inventario está por arriba de 5 unidades. 👍</div>';
  } catch (e) {
    toast(e.message, true);
  }
}

function kpi(label, value, clase = '') {
  return `<div class="kpi ${clase}"><div class="label">${label}</div><div class="value">${value}</div></div>`;
}

async function cargarReportes() {
  try {
    const r = await apiFetch('/reportes/resumen');
    document.getElementById('repResumen').innerHTML = `
      ${kpi('Total vendido', dinero(r.totalVendido), 'amber')}
      ${kpi('N° de ventas', r.numVentas)}
      ${kpi('Ticket promedio', dinero(r.numVentas ? r.totalVendido / r.numVentas : 0))}`;

    const masVendidos = await apiFetch('/reportes/mas-vendidos');
    const tmv = document.getElementById('tablaMasVendidos');
    tmv.innerHTML = masVendidos.length
      ? `<table class="table-c"><thead><tr><th>#</th><th>Producto</th><th>Unidades vendidas</th><th>Ingresos</th></tr></thead><tbody>
          ${masVendidos.map((p, i) => `<tr><td>${i + 1}</td><td><strong>${escapeHtml(p.producto)}</strong></td><td>${p.cantidadVendida} u.</td><td>${dinero(p.ingresos)}</td></tr>`).join('')}
         </tbody></table>`
      : '<div class="empty">Aún no hay ventas registradas.</div>';

    const inv = await apiFetch('/reportes/inventario');
    const ti = document.getElementById('tablaInventario');
    ti.innerHTML = `<table class="table-c"><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th></tr></thead><tbody>
        ${inv.map((p) => `<tr><td><strong>${escapeHtml(p.nombre)}</strong></td><td><span class="badge-c badge-cat">${escapeHtml(p.categoria)}</span></td><td>${dinero(p.precio)}</td><td><span class="badge-c ${p.stock < 5 ? 'badge-low' : 'badge-ok'}">${p.stock} u.</span></td></tr>`).join('')}
       </tbody></table>`;
  } catch (e) {
    toast(e.message, true);
  }
}
