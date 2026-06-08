let carrito = [];
let cacheProductos = [];
let cacheClientes = [];

async function prepararVenta() {
  carrito = [];
  try {
    [cacheProductos, cacheClientes] = await Promise.all([
      apiFetch('/productos'),
      apiFetch('/clientes'),
    ]);
  } catch (e) {
    return toast(e.message, true);
  }

  const selCliente = document.getElementById('ventaCliente');
  selCliente.innerHTML = cacheClientes.length
    ? cacheClientes.map((c) => `<option value="${c._id}">${escapeHtml(c.nombre)}</option>`).join('')
    : '<option value="">— Registra un cliente primero —</option>';

  const selProd = document.getElementById('ventaProducto');
  selProd.innerHTML = cacheProductos
    .map((p) => `<option value="${p._id}">${escapeHtml(p.nombre)} — ${dinero(p.precio)} (stock ${p.stock})</option>`)
    .join('');

  renderCarrito();
}

function agregarLinea() {
  const prodId = document.getElementById('ventaProducto').value;
  const cantidad = Number(document.getElementById('ventaCantidad').value);
  if (!prodId || cantidad < 1) return toast('Selecciona un producto y cantidad válida.', true);

  const prod = cacheProductos.find((p) => p._id === prodId);
  if (!prod) return;

  const existente = carrito.find((l) => l.productoId === prodId);
  const yaEnCarrito = existente ? existente.cantidad : 0;
  if (yaEnCarrito + cantidad > prod.stock) {
    return toast(`Stock insuficiente de "${prod.nombre}" (disponible ${prod.stock}).`, true);
  }

  if (existente) existente.cantidad += cantidad;
  else carrito.push({ productoId: prodId, nombre: prod.nombre, precio: prod.precio, cantidad });

  renderCarrito();
}

function quitarLinea(i) {
  carrito.splice(i, 1);
  renderCarrito();
}

function renderCarrito() {
  const cont = document.getElementById('lineasVenta');
  if (!carrito.length) {
    cont.innerHTML = '<div class="empty">Sin productos aún</div>';
    document.getElementById('ventaTotal').textContent = dinero(0);
    return;
  }
  let total = 0;
  cont.innerHTML = carrito.map((l, i) => {
    const sub = l.precio * l.cantidad;
    total += sub;
    return `
      <div class="linea-venta">
        <div class="ln-nombre">${escapeHtml(l.nombre)}<br><small class="text-muted-c">${l.cantidad} × ${dinero(l.precio)}</small></div>
        <strong>${dinero(sub)}</strong>
        <button class="x-close" onclick="quitarLinea(${i})" title="Quitar">×</button>
      </div>`;
  }).join('');
  document.getElementById('ventaTotal').textContent = dinero(total);
}

async function finalizarVenta() {
  const clienteId = document.getElementById('ventaCliente').value;
  if (!clienteId) return toast('Selecciona un cliente.', true);
  if (!carrito.length) return toast('Agrega al menos un producto.', true);

  try {
    const venta = await apiFetch('/ventas', {
      method: 'POST',
      body: JSON.stringify({
        clienteId,
        items: carrito.map((l) => ({ productoId: l.productoId, cantidad: l.cantidad })),
      }),
    });
    toast(`Venta ${venta.folio} generada.`);
    mostrarTicket(venta);
    carrito = [];
    prepararVenta();
  } catch (e) {
    toast(e.message, true);
  }
}

function mostrarTicket(v) {
  abrirModal({
    titulo: `Ticket ${v.folio}`,
    textoGuardar: 'Imprimir',
    cuerpo: `
      <div style="font-size:14px">
        <p style="margin:0 0 4px"><strong>Cliente:</strong> ${escapeHtml(v.clienteNombre)}</p>
        <p style="margin:0 0 4px"><strong>Fecha:</strong> ${fecha(v.fecha)}</p>
        <p style="margin:0 0 12px"><strong>Atendió:</strong> ${escapeHtml(v.vendedor || '—')}</p>
        <table class="table-c">
          <thead><tr><th>Producto</th><th>Cant.</th><th class="text-right">Subtotal</th></tr></thead>
          <tbody>
            ${v.items.map((it) => `<tr><td>${escapeHtml(it.nombre)}</td><td>${it.cantidad}</td><td class="text-right">${dinero(it.subtotal)}</td></tr>`).join('')}
          </tbody>
        </table>
        <div style="display:flex;justify-content:space-between;margin-top:14px;padding-top:12px;border-top:2px solid var(--line)">
          <strong>Total</strong><span class="ticket-total" style="font-size:22px">${dinero(v.total)}</span>
        </div>
      </div>`,
  });
  document.getElementById('modalGuardar').onclick = () => window.print();
}

// ---------- HISTORIAL ----------
async function cargarHistorial() {
  const desde = document.getElementById('histDesde').value;
  const hasta = document.getElementById('histHasta').value;
  const monto = document.getElementById('histMonto').value;
  const params = new URLSearchParams();
  if (desde) params.set('desde', desde);
  if (hasta) params.set('hasta', hasta);
  if (monto) params.set('montoMayor', monto);

  try {
    const ventas = await apiFetch('/ventas?' + params.toString());
    renderHistorial(ventas);
  } catch (e) {
    toast(e.message, true);
  }
}

function renderHistorial(ventas) {
  const cont = document.getElementById('tablaHistorial');
  if (!ventas.length) {
    cont.innerHTML = '<div class="empty">No hay ventas en este filtro.</div>';
    return;
  }
  cont.innerHTML = `
    <table class="table-c">
      <thead><tr><th>Folio</th><th>Fecha</th><th>Cliente</th><th>Artículos</th><th>Total</th><th class="text-right"></th></tr></thead>
      <tbody>
        ${ventas.map((v) => `
          <tr>
            <td><strong>${escapeHtml(v.folio)}</strong></td>
            <td>${fecha(v.fecha)}</td>
            <td>${escapeHtml(v.clienteNombre)}</td>
            <td>${v.items.reduce((a, b) => a + b.cantidad, 0)} u.</td>
            <td><strong>${dinero(v.total)}</strong></td>
            <td class="text-right"><button class="btn-c btn-ghost btn-sm" onclick='mostrarTicket(${JSON.stringify(v)})'>Ver ticket</button></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function limpiarFiltrosHist() {
  document.getElementById('histDesde').value = '';
  document.getElementById('histHasta').value = '';
  document.getElementById('histMonto').value = '';
  cargarHistorial();
}
