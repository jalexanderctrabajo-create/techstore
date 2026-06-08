import { Router } from 'express';
import Venta from '../models/Venta.js';
import Producto from '../models/Producto.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// GET /api/reportes/resumen  -> tarjetas del dashboard + "Total vendido" (consulta requerida)
router.get('/resumen', auth, async (req, res) => {
  try {
    const [agg] = await Venta.aggregate([
      { $group: { _id: null, totalVendido: { $sum: '$total' }, numVentas: { $sum: 1 } } },
    ]);
    const numProductos = await Producto.countDocuments();
    const stockBajo = await Producto.countDocuments({ stock: { $lt: 5 } });

    res.json({
      totalVendido: agg?.totalVendido || 0,
      numVentas: agg?.numVentas || 0,
      numProductos,
      stockBajo,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reportes/ventas-por-fecha?desde=&hasta=  -> ventas agrupadas por día
router.get('/ventas-por-fecha', auth, async (req, res) => {
  try {
    const match = {};
    if (req.query.desde || req.query.hasta) {
      match.fecha = {};
      if (req.query.desde) match.fecha.$gte = new Date(req.query.desde);
      if (req.query.hasta) {
        const hasta = new Date(req.query.hasta);
        hasta.setHours(23, 59, 59, 999);
        match.fecha.$lte = hasta;
      }
    }

    const datos = await Venta.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$fecha' } },
          totalDia: { $sum: '$total' },
          numVentas: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, fecha: '$_id', totalDia: 1, numVentas: 1 } },
    ]);

    res.json(datos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reportes/mas-vendidos  -> productos más vendidos (por cantidad)
router.get('/mas-vendidos', auth, async (req, res) => {
  try {
    const datos = await Venta.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.nombre',
          cantidadVendida: { $sum: '$items.cantidad' },
          ingresos: { $sum: '$items.subtotal' },
        },
      },
      { $sort: { cantidadVendida: -1 } },
      { $limit: 10 },
      { $project: { _id: 0, producto: '$_id', cantidadVendida: 1, ingresos: 1 } },
    ]);

    res.json(datos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reportes/inventario  -> inventario disponible ordenado por stock
router.get('/inventario', auth, async (req, res) => {
  try {
    const productos = await Producto.find().sort({ stock: 1 }).select('nombre categoria precio stock');
    res.json(productos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
