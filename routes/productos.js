import { Router } from 'express';
import Producto from '../models/Producto.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// GET /api/productos  -> Consultar productos
// Soporta ?stockBajo=true para "productos con stock menor a 5" (consulta requerida)
router.get('/', auth, async (req, res) => {
  try {
    const filtro = {};
    if (req.query.stockBajo === 'true') filtro.stock = { $lt: 5 };
    if (req.query.buscar) filtro.nombre = { $regex: req.query.buscar, $options: 'i' };

    const productos = await Producto.find(filtro).sort({ createdAt: -1 });
    res.json(productos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/productos/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado.' });
    res.json(producto);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/productos  -> Registrar producto
router.post('/', auth, async (req, res) => {
  try {
    const producto = await Producto.create(req.body);
    res.status(201).json(producto);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/productos/:id  -> Actualizar producto
router.put('/:id', auth, async (req, res) => {
  try {
    const producto = await Producto.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado.' });
    res.json(producto);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/productos/:id  -> Eliminar producto
router.delete('/:id', auth, async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado.' });
    res.json({ mensaje: 'Producto eliminado.', producto });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
