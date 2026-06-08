import { Router } from 'express';
import Cliente from '../models/Cliente.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// GET /api/clientes  -> Consultar clientes
router.get('/', auth, async (req, res) => {
  try {
    const filtro = {};
    if (req.query.buscar) filtro.nombre = { $regex: req.query.buscar, $options: 'i' };
    const clientes = await Cliente.find(filtro).sort({ createdAt: -1 });
    res.json(clientes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/clientes/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const cliente = await Cliente.findById(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json(cliente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/clientes  -> Registrar cliente
router.post('/', auth, async (req, res) => {
  try {
    const cliente = await Cliente.create(req.body);
    res.status(201).json(cliente);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/clientes/:id  -> Editar cliente
router.put('/:id', auth, async (req, res) => {
  try {
    const cliente = await Cliente.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json(cliente);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/clientes/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const cliente = await Cliente.findByIdAndDelete(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json({ mensaje: 'Cliente eliminado.', cliente });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
