const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { WebpayPlus, Options, IntegrationApiKeys, IntegrationCommerceCodes, Environment } = require('transbank-sdk');

const app = express();
const { MONGO_URI, JWT_SECRET } = process.env;
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '127.0.0.1';
const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://127.0.0.1:5173').replace(/\/+$/, '');

// Webpay usa el ambiente de integración.
const tbk = new WebpayPlus.Transaction(
    new Options(IntegrationCommerceCodes.WEBPAY_PLUS,
    IntegrationApiKeys.WEBPAY,
    Environment.Integration)
);


// Colecciones de MongoDB.
const UserSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    rut: { type: String, required: true },
    direccion: { type: String, required: true },
    isAdmin: { type: Boolean, default: false }
});
const User = mongoose.model('User', UserSchema);

const ProductSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    precio: { type: Number, required: true },
    imagen: { type: String, required: true },
    categoria: { type: String, required: true },
    descripcion: { type: String, default: "" }
}, { timestamps: true });
const Product = mongoose.model('Product', ProductSchema);

const BlogSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    fecha: { type: String, required: true },
    autor: { type: String, required: true },
    imagen: { type: String },
    contenido: { type: String, required: true }
}, { timestamps: true });
const Blog = mongoose.model('Blog', BlogSchema);

const CarritoSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
        {
            producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            cantidad: { type: Number, required: true, min: 1, default: 1 }
        }
    ]
}, { timestamps: true });
const Carrito = mongoose.model('Carrito', CarritoSchema);

const OrderSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    email: { type: String, required: true },
    total: { type: Number, required: true },
    status: {
        type: String,
        required: true,
        default: 'pending',
        enum: ['pending', 'paid', 'failed']
    },
    token: { type: String, default: null },
    buyOrder: { type: String, required: true, unique: true },
    sessionId: { type: String, required: true },
    paymentResult: { type: Object, default: null }
}, { timestamps: true });
const Order = mongoose.model('Order', OrderSchema);

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authMiddleware = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ message: 'No hay token, permiso denegado' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.usuario = decoded.usuario;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token no es válido' });
    }
};

const adminMiddleware = (req, res, next) => {
    if (!req.usuario || !req.usuario.isAdmin) {
        return res.status(403).json({ message: 'Acceso denegado.' });
    }
    next();
};


// Catálogo y publicaciones.
app.get('/api/productos', async (req, res) => {
    try {
        const productos = await Product.find().sort({ createdAt: -1 });
        res.json(productos);
    } catch (err) { res.status(500).json({ message: 'Error en el servidor' }); }
});

app.get('/api/productos/:id', async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: 'ID de producto inválido.' });
    }
    try {
        const producto = await Product.findById(req.params.id);
        if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });
        res.json(producto);
    } catch (err) { res.status(500).json({ message: 'No se pudo consultar el producto.' }); }
});

app.get('/api/blogs', async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json(blogs);
    } catch (err) { res.status(500).json({ message: 'Error en el servidor' }); }
});

app.get('/api/blogs/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) return res.status(404).json({ message: 'Artículo no encontrado' });
        res.json(blog);
    } catch (err) { res.status(500).json({ message: 'Error de servidor o ID inválido' }); }
});

// Registro e inicio de sesión.
app.post('/api/auth/register', async (req, res) => {
    try {
        const { nombre, email, password, rut, direccion } = req.body;
        let usuario = await User.findOne({ email });
        if (usuario) return res.status(400).json({ message: 'El email ya está registrado.' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        usuario = new User({
            nombre, email, password: hashedPassword, rut, direccion,
            isAdmin: (await User.countDocuments()) === 0
        });
        await usuario.save();
        res.status(201).json({ message: '¡Usuario registrado con éxito!' });
    } catch (error) { res.status(500).json({ message: 'Error en el servidor.' }); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const usuario = await User.findOne({ email });
        if (!usuario) return res.status(400).json({ message: 'Email o contraseña incorrectos.' });

        const isMatch = await bcrypt.compare(password, usuario.password);
        if (!isMatch) return res.status(400).json({ message: 'Email o contraseña incorrectos.' });

        const payload = { usuario: { id: usuario.id, nombre: usuario.nombre, isAdmin: usuario.isAdmin } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, isAdmin: usuario.isAdmin });
        });
    } catch (error) { res.status(500).json({ message: 'Error en el servidor.' }); }
});

// Perfil del usuario autenticado.
app.get('/api/auth/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.usuario.id).select('-password');
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error del servidor' });
    }
});

// Carrito del usuario autenticado.
app.get('/api/carrito', authMiddleware, async (req, res) => {
    try {
        const carrito = await Carrito.findOne({ user: req.usuario.id }).populate('items.producto');
        if (!carrito) return res.json([]);
        res.json(carrito.items.filter(item => item.producto));
    } catch (err) { res.status(500).json({ message: 'Error en el servidor' }); }
});

app.post('/api/carrito/agregar', authMiddleware, async (req, res) => {
    const { productoId } = req.body;
    const userId = req.usuario.id;
    try {
        let carrito = await Carrito.findOne({ user: userId });
        if (!carrito) carrito = new Carrito({ user: userId, items: [] });

        const itemExistente = carrito.items.find(item => item.producto.toString() === productoId);
        if (itemExistente) itemExistente.cantidad += 1;
        else carrito.items.push({ producto: productoId, cantidad: 1 });

        await carrito.save();
        res.status(200).json({ message: 'Producto añadido al carrito' });
    } catch (err) { res.status(500).json({ message: 'Error en el servidor' }); }
});

app.delete('/api/carrito/eliminar/:productoId', authMiddleware, async (req, res) => {
    const { productoId } = req.params;
    const userId = req.usuario.id;
    try {
        const carrito = await Carrito.findOne({ user: userId });
        if (carrito) {
            carrito.items = carrito.items.filter(item => item.producto.toString() !== productoId);
            await carrito.save();
        }
        res.status(200).json({ message: 'Producto eliminado del carrito' });
    } catch (err) { res.status(500).json({ message: 'Error en el servidor' }); }
});

app.delete('/api/carrito/vaciar', authMiddleware, async (req, res) => {
    const userId = req.usuario.id;
    try {
        await Carrito.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
        res.status(200).json({ message: 'Carrito vaciado con éxito' });
    } catch (err) { res.status(500).json({ message: 'Error en el servidor' }); }
});

// Administración de productos y usuarios.
function productFields(body) {
    const fields = {};
    for (const name of ['nombre', 'imagen', 'categoria', 'descripcion']) {
        if (!Object.hasOwn(body, name)) continue;
        if (typeof body[name] !== 'string') return null;
        fields[name] = body[name].trim();
    }
    if (Object.hasOwn(body, 'precio')) {
        const { precio } = body;
        if (typeof precio !== 'number' && (typeof precio !== 'string' || !precio.trim())) return null;
        fields.precio = Number(precio);
        if (!Number.isFinite(fields.precio) || fields.precio < 0) return null;
    }
    return Object.keys(fields).length ? fields : null;
}

function handleProductError(error, res) {
    if (error instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({ message: 'Revisa los campos obligatorios y el precio del producto.' });
    }
    return res.status(500).json({ message: 'No se pudo guardar el producto.' });
}

app.post('/api/productos', [authMiddleware, adminMiddleware], async (req, res) => {
    const fields = productFields(req.body);
    if (!fields) return res.status(400).json({ message: 'Los datos del producto no son válidos.' });
    try {
        const producto = await Product.create(fields);
        res.status(201).json(producto);
    } catch (error) {
        handleProductError(error, res);
    }
});

app.delete('/api/productos/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: 'ID de producto inválido.' });
    }
    try {
        const producto = await Product.findByIdAndDelete(req.params.id);
        if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });
        res.status(200).json({ message: 'Producto eliminado con éxito' });
    } catch {
        res.status(500).json({ message: 'No se pudo eliminar el producto.' });
    }
});

app.put('/api/productos/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: 'ID de producto inválido.' });
    }
    const fields = productFields(req.body);
    if (!fields) return res.status(400).json({ message: 'Los datos del producto no son válidos.' });
    try {
        const producto = await Product.findByIdAndUpdate(req.params.id, { $set: fields }, { new: true, runValidators: true });
        if (!producto) return res.status(404).json({ message: 'Producto no encontrado' });
        res.status(200).json(producto);
    } catch (error) {
        handleProductError(error, res);
    }
});

app.get('/api/users', [authMiddleware, adminMiddleware], async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
});

app.delete('/api/users/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    if (req.params.id === req.usuario.id) return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta.' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    await user.deleteOne();
    res.status(200).json({ message: 'Usuario eliminado con éxito' });
});

app.put('/api/users/toggle-admin/:id', [authMiddleware, adminMiddleware], async (req, res) => {
    if (req.params.id === req.usuario.id) return res.status(400).json({ message: 'No puedes cambiar tu propio estado.' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    user.isAdmin = !user.isAdmin;
    await user.save();
    res.status(200).json({ message: 'Estado de admin actualizado' });
});

// Inicio y confirmación de pagos de integración.
app.post('/api/pay', async (req, res) => {
  const { userName, email, total } = req.body;

  try {
    if (!userName || !email || !total) {
      return res.status(400).json({ error: 'Faltan datos para crear la orden' });
    }

    const buyOrder = `BO-${Date.now()}`;
    const sessionId = `SID-${Date.now()}`;
    const amount = Math.round(total);

    const returnUrl = FRONTEND_URL + '/payment-result';

    console.log("Iniciando Webpay...", buyOrder, amount, returnUrl);

    const newOrder = new Order({
      userName, email, total: amount, status: 'pending',
      buyOrder, sessionId
    });

    const createResponse = await tbk.create(buyOrder, sessionId, amount, returnUrl);

    newOrder.token = createResponse.token;
    await newOrder.save();

    res.json({
      url: createResponse.url,
      token: createResponse.token
    });

  } catch (error) {
    console.error("Error al crear pago en Webpay:", error);
    res.status(500).json({ error: 'Error al iniciar el pago', details: error.message });
  }
});

app.post('/api/commit', async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: 'No se proporcionó token' });

  let order;
  try {
    order = await Order.findOne({ token: token });
    if (!order) return res.status(404).json({ error: 'Orden no encontrada' });

    const commitResponse = await tbk.commit(token);
    order.paymentResult = commitResponse;

    if (commitResponse.responseCode === 0) {
      order.status = 'paid';
    } else {
      order.status = 'failed';
    }
    await order.save();
    res.json(commitResponse);
  } catch (error) {
    console.error("Error al confirmar pago en Webpay:", error);
    if (order) {
      order.status = 'failed';
      order.paymentResult = { error: error.message };
      await order.save();
    }
    res.status(500).json({ error: 'Error al confirmar el pago', details: error.message });
  }
});

async function start() {
    if (!MONGO_URI || !JWT_SECRET) {
        console.error('Configura MONGO_URI y JWT_SECRET en proyecto-backend/.env.');
        process.exitCode = 1;
        return;
    }

    try {
        await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
        app.listen(PORT, HOST, () => {
            console.log('MongoDB conectado. API en http://' + HOST + ':' + PORT);
        });
    } catch (error) {
        console.error('No se pudo conectar a MongoDB (' + error.name + '). Verifica la configuración y el acceso al clúster.');
        process.exitCode = 1;
    }
}

start();
