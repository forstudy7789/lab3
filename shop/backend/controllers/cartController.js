const pool = require('../config/database');

let carts = {};

const cartController = {
  getCart: async (req, res) => {
    try {
      const userId = req.user.id;
      const userCart = carts[userId] || [];
      
      if (userCart.length > 0) {
        const serviceIds = userCart.map(item => item.serviceId);
        const servicesResult = await pool.query(
          'SELECT * FROM Services WHERE id = ANY($1)',
          [serviceIds]
        );
        
        const cartWithDetails = userCart.map(item => {
          const service = servicesResult.rows.find(s => s.id === item.serviceId);
          return {
            ...item,
            service: service || null
          };
        });

        res.json(cartWithDetails);
      } else {
        res.json([]);
      }
    } catch (error) {
      console.error('Get cart error:', error);
      res.status(500).json({ 
        message: 'Ошибка при получении корзины' 
      });
    }
  },

  addToCart: async (req, res) => {
    try {
      const { serviceId } = req.body;
      const userId = req.user.id;

      if (!serviceId) {
        return res.status(400).json({ 
          message: 'ID услуги обязателен' 
        });
      }

      const serviceResult = await pool.query(
        'SELECT * FROM Services WHERE id = $1 AND is_active = true',
        [serviceId]
      );

      if (serviceResult.rows.length === 0) {
        return res.status(404).json({ 
          message: 'Услуга не найдена' 
        });
      }

      if (!carts[userId]) {
        carts[userId] = [];
      }

      const existingItemIndex = carts[userId].findIndex(
        item => item.serviceId === serviceId
      );

      if (existingItemIndex > -1) {
        carts[userId][existingItemIndex].quantity += 1;
      } else {
        carts[userId].push({
          serviceId,
          quantity: 1,
          addedAt: new Date()
        });
      }

      res.json({ 
        message: 'Услуга добавлена в корзину',
        cart: carts[userId]
      });
    } catch (error) {
      console.error('Add to cart error:', error);
      res.status(500).json({ 
        message: 'Ошибка при добавлении в корзину' 
      });
    }
  },

  removeFromCart: async (req, res) => {
    try {
      const { serviceId } = req.params;
      const userId = req.user.id;

      if (!carts[userId]) {
        return res.status(404).json({ 
          message: 'Корзина не найдена' 
        });
      }

      carts[userId] = carts[userId].filter(
        item => item.serviceId !== parseInt(serviceId)
      );

      res.json({ 
        message: 'Услуга удалена из корзины',
        cart: carts[userId]
      });
    } catch (error) {
      console.error('Remove from cart error:', error);
      res.status(500).json({ 
        message: 'Ошибка при удалении из корзины' 
      });
    }
  },

  updateCartItem: async (req, res) => {
    try {
      const { serviceId } = req.params;
      const { quantity } = req.body;
      const userId = req.user.id;

      if (!carts[userId]) {
        return res.status(404).json({ 
          message: 'Корзина не найдена' 
        });
      }

      const itemIndex = carts[userId].findIndex(
        item => item.serviceId === parseInt(serviceId)
      );

      if (itemIndex === -1) {
        return res.status(404).json({ 
          message: 'Услуга не найдена в корзине' 
        });
      }

      if (quantity < 1) {
        // Удаляем если количество меньше 1
        carts[userId].splice(itemIndex, 1);
      } else {
        // Обновляем количество
        carts[userId][itemIndex].quantity = quantity;
      }

      res.json({ 
        message: 'Корзина обновлена',
        cart: carts[userId]
      });
    } catch (error) {
      console.error('Update cart error:', error);
      res.status(500).json({ 
        message: 'Ошибка при обновлении корзины' 
      });
    }
  },

  clearCart: async (req, res) => {
    try {
      const userId = req.user.id;
      carts[userId] = [];
      
      res.json({ 
        message: 'Корзина очищена' 
      });
    } catch (error) {
      console.error('Clear cart error:', error);
      res.status(500).json({ 
        message: 'Ошибка при очистке корзины' 
      });
    }
  }
};

module.exports = cartController;