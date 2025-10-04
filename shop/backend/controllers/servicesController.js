const pool = require('../config/database');

const servicesController = {
  getAllServices: async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT * FROM Services WHERE is_active = true ORDER BY name'
      );
      
      res.json(result.rows);
    } catch (error) {
      console.error('Get services error:', error);
      res.status(500).json({ 
        message: 'Ошибка при получении услуг' 
      });
    }
  },

  getServiceById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const result = await pool.query(
        'SELECT * FROM Services WHERE id = $1 AND is_active = true',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ 
          message: 'Услуга не найдена' 
        });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Get service error:', error);
      res.status(500).json({ 
        message: 'Ошибка при получении услуги' 
      });
    }
  },

  createService: async (req, res) => {
    try {
      const { name, description, duration, price } = req.body;

      if (!name || !duration || !price) {
        return res.status(400).json({ 
          message: 'Название, длительность и цена обязательны' 
        });
      }

      const result = await pool.query(
        `INSERT INTO Services (name, description, duration, price) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [name, description, duration, price]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create service error:', error);
      res.status(500).json({ 
        message: 'Ошибка при создании услуги' 
      });
    }
  }
};

module.exports = servicesController;