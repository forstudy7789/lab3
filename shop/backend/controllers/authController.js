const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const authController = {
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          message: 'Email и пароль обязательны' 
        });
      }

      const userResult = await pool.query(
        `SELECT u.*, r.name as role_name 
         FROM Users u 
         LEFT JOIN Roles r ON u.role_id = r.id 
         WHERE u.email = $1`,
        [email]
      );

      if (userResult.rows.length === 0) {
        return res.status(401).json({ 
          message: 'Неверный email или пароль' 
        });
      }

      const user = userResult.rows[0];

      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        return res.status(401).json({ 
          message: 'Неверный email или пароль' 
        });
      }

      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email,
          role: user.role_name 
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      const { password: _, ...userWithoutPassword } = user;

      res.json({
        message: 'Успешный вход',
        token,
        user: userWithoutPassword
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ 
        message: 'Ошибка сервера при авторизации' 
      });
    }
  },

  getProfile: async (req, res) => {
    try {
      const { password: _, ...userWithoutPassword } = req.user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ 
        message: 'Ошибка при получении профиля' 
      });
    }
  },

  register: async (req, res) => {
    try {
      const { email, password, first_name, last_name, phone } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          message: 'Email и пароль обязательны' 
        });
      }

      const existingUser = await pool.query(
        'SELECT id FROM Users WHERE email = $1',
        [email]
      );

      if (existingUser.rows.length > 0) {
        return res.status(400).json({ 
          message: 'Пользователь с таким email уже существует' 
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await pool.query(
        `INSERT INTO Users (email, password, first_name, last_name, phone, role_id) 
         VALUES ($1, $2, $3, $4, $5, 2) 
         RETURNING id, email, first_name, last_name, phone, created_at`,
        [email, hashedPassword, first_name, last_name, phone]
      );

      res.status(201).json({
        message: 'Пользователь успешно зарегистрирован',
        user: newUser.rows[0]
      });

    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ 
        message: 'Ошибка при регистрации' 
      });
    }
  }
};

module.exports = authController;