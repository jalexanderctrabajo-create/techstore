# TechStore — Sistema Web de Ventas con MongoDB

Aplicación web de ventas para la empresa ficticia **TechStore**, desarrollada como
proyecto final. Permite administrar usuarios, productos, clientes y ventas, con
reportes y control de inventario. Toda la información se almacena en **MongoDB**
mediante documentos JSON.

---

## 1. Arquitectura

```
┌─────────────────────┐      HTTPS/JSON      ┌─────────────────────┐      ┌──────────────────┐
│   FRONTEND           │  ◄───────────────►   │   BACKEND            │ ◄──► │   BASE DE DATOS   │
│   HTML5 + CSS3       │     API REST         │   Node.js + Express  │      │   MongoDB Atlas   │
│   Bootstrap + JS     │                      │   JWT + Mongoose     │      │   (documentos JSON)│
└─────────────────────┘                      └─────────────────────┘      └──────────────────┘
   (Vercel / Render)                              (Render)                     (nube)
```

En este proyecto el **backend Express sirve también el frontend estático** (carpeta
`public/`), por lo que puede desplegarse todo como un único servicio en Render.
Si prefieres separarlo, el frontend puede subirse a Vercel apuntando a la URL del backend.

**Stack elegido** (Opción 1 del documento): Node.js + Express en el backend y
HTML5/CSS3/Bootstrap/JavaScript en el frontend.

---

## 2. Modelo de colecciones MongoDB

### `users`
```json
{
  "_id": "ObjectId",
  "nombre": "Administrador",
  "email": "admin@techstore.com",
  "password": "<hash bcrypt>",
  "rol": "admin | vendedor",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### `productos`
```json
{
  "_id": "ObjectId",
  "nombre": "Laptop HP Pavilion 15",
  "descripcion": "Ryzen 5, 16GB RAM",
  "categoria": "Cómputo",
  "precio": 14999,
  "stock": 8
}
```

### `clientes`
```json
{
  "_id": "ObjectId",
  "nombre": "María González",
  "email": "maria@example.com",
  "telefono": "6671112233",
  "direccion": "Av. Obregón 123"
}
```

### `ventas`  (con detalle de productos embebido)
```json
{
  "_id": "ObjectId",
  "folio": "TS-20260607-0001",
  "cliente": "ObjectId(cliente)",
  "clienteNombre": "María González",
  "items": [
    { "producto": "ObjectId", "nombre": "Laptop", "precio": 14999, "cantidad": 1, "subtotal": 14999 }
  ],
  "total": 14999,
  "vendedor": "Administrador",
  "fecha": "Date"
}
```

---

## 3. API REST

Todas las rutas (excepto autenticación) requieren el header
`Authorization: Bearer <token>`.

| Método | Endpoint                                | Descripción |
|--------|-----------------------------------------|-------------|
| POST   | `/api/auth/registro`                    | Registrar usuario |
| POST   | `/api/auth/login`                       | Iniciar sesión |
| GET    | `/api/productos`                        | Consultar productos |
| GET    | `/api/productos?stockBajo=true`         | **Productos con stock menor a 5** |
| POST   | `/api/productos`                        | Registrar producto |
| PUT    | `/api/productos/:id`                    | Actualizar producto |
| DELETE | `/api/productos/:id`                    | Eliminar producto |
| GET    | `/api/clientes`                         | Consultar clientes |
| POST   | `/api/clientes`                         | Registrar cliente |
| PUT    | `/api/clientes/:id`                     | Editar cliente |
| DELETE | `/api/clientes/:id`                     | Eliminar cliente |
| GET    | `/api/ventas`                           | Consultar ventas |
| GET    | `/api/ventas?montoMayor=10000`          | **Ventas mayores a $10,000** |
| POST   | `/api/ventas`                           | Registrar venta (calcula total y descuenta stock) |
| GET    | `/api/reportes/resumen`                 | **Total vendido** + KPIs |
| GET    | `/api/reportes/ventas-por-fecha`        | Ventas agrupadas por día |
| GET    | `/api/reportes/mas-vendidos`            | Productos más vendidos |
| GET    | `/api/reportes/inventario`              | Inventario disponible |

### Consultas MongoDB requeridas (dónde están implementadas)
- **Todos los productos** → `GET /api/productos` (`Producto.find()`)
- **Stock menor a 5** → `Producto.find({ stock: { $lt: 5 } })`
- **Ventas mayores a $10,000** → `Venta.find({ total: { $gt: 10000 } })`
- **Total vendido** → `Venta.aggregate([{ $group: { _id: null, totalVendido: { $sum: '$total' } } }])`

---

## 4. Cómo ejecutarlo en local

Requisitos: Node.js 18+ y una base de datos MongoDB (Atlas o local).

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
#    edita .env y pega tu cadena de conexión de MongoDB Atlas

# 3. Cargar datos de ejemplo (opcional, recomendado)
npm run seed

# 4. Arrancar
npm start
```

Abre <http://localhost:3000>.
Usuario de prueba (tras el seed): **admin@techstore.com** / **admin123**

---

## 5. Despliegue gratuito en Internet

### a) Base de datos — MongoDB Atlas
1. Crea una cuenta en <https://www.mongodb.com/atlas> y un cluster **gratuito (M0)**.
2. En *Database Access* crea un usuario con contraseña.
3. En *Network Access* agrega la IP `0.0.0.0/0` (acceso desde cualquier lugar).
4. En *Connect → Drivers* copia la cadena `mongodb+srv://...` — esa es tu `MONGODB_URI`.

### b) Backend + Frontend — Render
1. Sube este proyecto a un repositorio de GitHub.
2. En <https://render.com> crea un **Web Service** conectado a ese repo.
3. Configuración:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. En *Environment* agrega las variables:
   - `MONGODB_URI` = tu cadena de Atlas
   - `JWT_SECRET` = una cadena larga y aleatoria
5. Despliega. Render te dará una URL pública tipo `https://techstore.onrender.com`.

> Como el backend ya sirve el frontend, con Render es suficiente. Si tu profesor
> pide el frontend en Vercel, súbelo aparte y cambia la constante `API` en
> `public/js/api.js` por la URL del backend de Render.

---

## 6. Estructura del proyecto

```
techstore/
├── server.js            # Servidor Express (API + frontend)
├── package.json
├── .env.example
├── config/db.js         # Conexión a MongoDB
├── middleware/auth.js   # Verificación de JWT
├── models/              # Esquemas Mongoose (colecciones)
│   ├── User.js  Producto.js  Cliente.js  Venta.js
├── routes/              # Rutas de la API REST
│   ├── auth.js  productos.js  clientes.js  ventas.js  reportes.js
├── seed/seed.js         # Datos de ejemplo
└── public/              # Frontend
    ├── index.html
    ├── css/styles.css
    └── js/  api.js  auth.js  productos.js  clientes.js  ventas.js  reportes.js  app.js
```

---

## 7. Funcionalidades implementadas

- **Login y registro** de usuarios con contraseña encriptada (bcrypt) y sesión por JWT.
- **Productos:** alta, edición, eliminación, consulta y búsqueda; filtro de stock bajo.
- **Clientes:** alta, edición, eliminación y consulta.
- **Ventas:** carrito con varios productos, cálculo automático del total,
  generación de folio, descuento de inventario y ticket imprimible.
- **Historial** de ventas con filtros por fecha y por monto.
- **Reportes:** total vendido, ticket promedio, productos más vendidos e inventario.
- **Dashboard** con indicadores clave y alerta de stock bajo.

---

Autor: Jesús Alexander Cedillo Chiquete
