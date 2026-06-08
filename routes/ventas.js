import { Router } from 'express';
import Venta from '../models/Venta.js';
import Producto from '../models/Producto.js';
import Cliente from '../models/Cliente.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Genera un folio tipo TS-20260607-0001
async function generarFolio() {
  const hoy = new Date();
  const ymd = hoy.toISOString().slice(0, 10).replace(/-/g, '');
  const count = await Venta.countDocuments();
  const consecutivo = String(count + 1).padStart(4, '0');
  return `TS-${ymd}-${consecutivo}`;
}

// GET /api/ventas  -> Consultar ventas
// Soporta ?montoMayor=10000 para "ventas mayores a $10,000" (consulta requerida)
router.get('/', auth, async (req, res) => {
  try {
    const filtro = {};
    if (req.query.montoMayor) filtro.total = { $gt: Number(req.query.montoMayor) };

    // Filtro por rango de fechas (usado en reportes "ventas por fecha")
    if (req.query.desde || req.query.hasta) {
      filtro.fecha = {};
      if (req.query.desde) filtro.fecha.$gte = new Date(req.query.desde);
      if (req.query.hasta) {
        const hasta = new Date(req.query.hasta);
        hasta.setHours(23, 59, 59, 999);
        filtro.fecha.$lte = hasta;
      }
    }

    const ventas = await Venta.find(filtro).sort({ fecha: -1 });
    res.json(ventas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/ventas/:id  -> Detalle de venta (para reimprimir ticket)
router.get('/:id', auth, async (req, res) => {
  try {
    const venta = await Venta.findById(req.params.id);
    if (!venta) return res.status(404).json({ error: 'Venta no encontrada.' });
    res.json(venta);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ventas  -> Registrar venta
// Body esperado: { clienteId, items: [{ productoId, cantidad }] }
router.post('/', auth, async (req, res) => {
  try {
    const { clienteId, items } = req.body;
    if (!clienteId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Debes indicar un cliente y al menos un producto.' });
    }

    const cliente = await Cliente.findById(clienteId);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado.' });

    // Construye los renglones validando stock y calculando subtotales
    const renglones = [];
    let total = 0;

    for (const it of items) {
      const producto = await Producto.findById(it.productoId);
      if (!producto) return res.status(404).json({ error: `Producto ${it.productoId} no existe.` });

      const cantidad = Number(it.cantidad);
      if (cantidad <= 0) return res.status(400).json({ error: 'La cantidad debe ser mayor a 0.' });
      if (producto.stock < cantidad) {
        return res
          .status(400)
          .json({ error: `Stock insuficiente de "${producto.nombre}" (disponible: ${producto.stock}).` });
      }

      const subtotal = producto.precio * cantidad;
      total += subtotal;
      renglones.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad,
        subtotal,
      });
    }

    // Descuenta el inventario
    for (const r of renglones) {
      await Producto.findByIdAndUpdate(r.producto, { $inc: { stock: -r.cantidad } });
    }

    const venta = await Venta.create({
      folio: await generarFolio(),
      cliente: cliente._id,
      clienteNombre: cliente.nombre,
      items: renglones,
      total,
      vendedor: req.usuario?.nombre || '',
    });

    res.status(201).json(venta);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
