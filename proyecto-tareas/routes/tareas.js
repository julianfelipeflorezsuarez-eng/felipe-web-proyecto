const express = require('express');
const router = express.Router();
const db = require('../db/conexion'); 

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM tareas ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    console.error('GET /tareas error:', err);
    res.status(500).json({ error: 'Error al obtener tareas' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { titulo } = req.body;
    if (!titulo || titulo.toString().trim() === '') {
      return res.status(400).json({ error: 'El título es obligatorio' });
    }

    const [result] = await db.query('INSERT INTO tareas (titulo) VALUES (?)', [titulo]);
    res.status(201).json({ mensaje: 'Tarea creada', id: result.insertId, titulo });
  } catch (err) {
    console.error('POST /tareas error:', err);
    res.status(500).json({ error: 'Error al crear tarea' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM tareas WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /tareas/:id error:', err);
    res.status(500).json({ error: 'Error al obtener la tarea' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, completada } = req.body;

    const fields = [];
    const values = [];

    if (typeof titulo !== 'undefined') {
      fields.push('titulo = ?');
      values.push(titulo);
    }

    if (typeof completada !== 'undefined') {
      const comp = completada === 1 || completada === '1' || completada === true ? 1 : 0;
      fields.push('completada = ?');
      values.push(comp);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'Nada para actualizar' });
    }

    values.push(id);
    const sql = `UPDATE tareas SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await db.query(sql, values);

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Tarea no encontrada' });

    res.json({ mensaje: 'Tarea actualizada' });
  } catch (err) {
    console.error('PUT /tareas/:id error:', err);
    res.status(500).json({ error: 'Error al actualizar la tarea' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM tareas WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json({ mensaje: 'Tarea eliminada' });
  } catch (err) {
    console.error('DELETE /tareas/:id error:', err);
    res.status(500).json({ error: 'Error al eliminar la tarea' });
  }
});

module.exports = router;
