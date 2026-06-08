import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Producto from '../models/Producto.js';
import Cliente from '../models/Cliente.js';
import Venta from '../models/Venta.js';

const productos = [
  { nombre: 'Laptop HP Pavilion 15', categoria: 'Cómputo', precio: 14999, stock: 8, descripcion: 'Ryzen 5, 16GB RAM, 512GB SSD' },
  { nombre: 'Mouse Logitech M170', categoria: 'Accesorios', precio: 249, stock: 3, descripcion: 'Inalámbrico, USB' },
  { nombre: 'Teclado Mecánico Redragon', categoria: 'Accesorios', precio: 899, stock: 12, descripcion: 'Switch rojo, RGB' },
  { nombre: 'Monitor Samsung 24"', categoria: 'Cómputo', precio: 3299, stock: 5, descripcion: 'Full HD, 75Hz' },
  { nombre: 'SSD Kingston 1TB', categoria: 'Almacenamiento', precio: 1599, stock: 2, descripcion: 'NVMe M.2' },
  { nombre: 'Audífonos Sony WH-1000XM4', categoria: 'Audio', precio: 6499, stock: 4, descripcion: 'Cancelación de ruido' },
  { nombre: 'Webcam Logitech C920', categoria: 'Accesorios', precio: 1299, stock: 7, descripcion: '1080p' },
  { nombre: 'Smartphone Xiaomi Redmi Note 13', categoria: 'Telefonía', precio: 5499, stock: 10, descripcion: '256GB, 8GB RAM' },
];

const clientes = [
  { nombre: 'María González', email: 'maria@example.com', telefono: '6671112233', direccion: 'Av. Obregón 123, Culiacán' },
  { nombre: 'Carlos Ramírez', email: 'carlos@example.com', telefono: '6674445566', direccion: 'Blvd. Pedro Infante 456' },
  { nombre: 'Laura Sánchez', email: 'laura@example.com', telefono: '6677778899', direccion: 'Col. Centro, Culiacán' },
];

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Producto.deleteMany({}),
    Cliente.deleteMany({}),
    Venta.deleteMany({}),
  ]);

  await User.create({
    nombre: 'Administrador',
    email: 'admin@techstore.com',
    password: 'admin123',
    rol: 'admin',
  });

  await Producto.insertMany(productos);
  await Cliente.insertMany(clientes);

  console.log('✅ Datos de ejemplo cargados.');
  console.log('   Usuario:  admin@techstore.com');
  console.log('   Password: admin123');

  await mongoose.disconnect();
  process.exit(0);
}

seed();
