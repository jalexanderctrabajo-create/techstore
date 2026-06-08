import mongoose from 'mongoose';

// Subdocumento: cada renglón de la venta
const itemSchema = new mongoose.Schema(
  {
    producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
    nombre: { type: String, required: true }, // se guarda "congelado" al momento de la venta
    precio: { type: Number, required: true, min: 0 },
    cantidad: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ventaSchema = new mongoose.Schema(
  {
    folio: { type: String, required: true, unique: true },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
    clienteNombre: { type: String, required: true }, // copia para el ticket
    items: { type: [itemSchema], required: true, validate: (v) => v.length > 0 },
    total: { type: Number, required: true, min: 0 },
    vendedor: { type: String, default: '' },
    fecha: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Venta', ventaSchema);
