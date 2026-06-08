import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();

function generarToken(user) {
  return jwt.sign(
    { id: user._id, nombre: user.nombre, email: user.email, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
}

// POST /api/auth/registro  -> Registro de usuarios
router.post('/registro', async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;
    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'Nombre, email y password son obligatorios.' });
    }
    const existe = await User.findOne({ email });
    if (existe) return res.status(409).json({ error: 'Ese email ya está registrado.' });

    const user = await User.create({ nombre, email, password, rol });
    res.status(201).json({ usuario: user, token: generarToken(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login  -> Inicio de sesión
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Credenciales incorrectas.' });

    const ok = await user.compararPassword(password);
    if (!ok) return res.status(401).json({ error: 'Credenciales incorrectas.' });

    res.json({ usuario: user, token: generarToken(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
