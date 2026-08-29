import express from 'express';
import cors from 'cors';
import multer from 'multer';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

const upload = multer({ dest: 'uploads/' });

let db;
(async () => {
  db = await open({
    filename: './transacciones.db',
    driver: sqlite3.Database
  });

  // Tabla de Entradas
  await db.exec(`
    CREATE TABLE IF NOT EXISTS ventas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
      tipoPartido TEXT,
      condicion TEXT,
      cantMayor INTEGER,
      cantJubilado INTEGER,
      monto_total REAL,
      comprobante_path TEXT,
      estado TEXT DEFAULT 'PENDIENTE_VALIDACION'
    )
  `);

  // Tabla de Gastos
  await db.exec(`
    CREATE TABLE IF NOT EXISTS gastos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
      categoria TEXT,
      monto REAL,
      descripcion TEXT
    )
  `);
})();

// Endpoint 1: Registrar Venta con Ticket y Fecha
app.post('/api/crear-transferencia', upload.single('comprobante'), async (req, res) => {
  try {
    const { tipoPartido, condicion, cantMayor, cantJubilado, total } = req.body;
    const comprobante_path = req.file ? req.file.path : null;
    const fechaISO = new Date().toISOString();

    const result = await db.run(
      `INSERT INTO ventas (fecha, tipoPartido, condicion, cantMayor, cantJubilado, monto_total, comprobante_path) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [fechaISO, tipoPartido, condicion, Number(cantMayor), Number(cantJubilado), Number(total), comprobante_path]
    );

    const nroTicket = `TKT-${String(result.lastID).padStart(5, '0')}`;
    const fechaFormateada = new Date(fechaISO).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    res.json({ 
      success: true, 
      ordenId: result.lastID,
      nroTicket: nroTicket,
      fecha: fechaFormateada
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar la orden' });
  }
});

// Endpoint 2: Consultar Ventas
app.get('/api/admin/transacciones', async (req, res) => {
  const ventas = await db.all(`SELECT * FROM ventas ORDER BY fecha DESC`);
  res.json(ventas);
});

// Endpoint 3: Aprobar Venta
app.put('/api/admin/aprobar/:id', async (req, res) => {
  await db.run(`UPDATE ventas SET estado = 'APROBADO' WHERE id = ?`, [req.params.id]);
  res.json({ success: true });
});

// Endpoint 4: Registrar Gasto
app.post('/api/admin/gastos', async (req, res) => {
  try {
    const { categoria, monto, descripcion } = req.body;
    await db.run(
      `INSERT INTO gastos (categoria, monto, descripcion) VALUES (?, ?, ?)`,
      [categoria, Number(monto), descripcion]
    );
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar gasto' });
  }
});

// Endpoint 5: Consultar Gastos
app.get('/api/admin/gastos', async (req, res) => {
  const gastos = await db.all(`SELECT * FROM gastos ORDER BY fecha DESC`);
  res.json(gastos);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor backend en ejecucion en el puerto ${PORT}`));