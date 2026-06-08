import mongoose from 'mongoose';

const clienteSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    telefono: { type: String, default: '', trim: true },
    direccion: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Cliente', clienteSchema);
