const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Server is running!', 
    timestamp: new Date().toISOString() 
  });
});

app.get('/api/services', (req, res) => {
  const services = [
    {
      id: 1,
      name: 'Стрижка',
      description: 'Профессиональная стрижка волос',
      duration: 60,
      price: 1500.00,
      is_active: true
    },
    {
      id: 2,
      name: 'Маникюр',
      description: 'Классический маникюр',
      duration: 90,
      price: 1200.00,
      is_active: true
    },
    {
      id: 3,
      name: 'Массаж',
      description: 'Расслабляющий массаж спины',
      duration: 60,
      price: 2000.00,
      is_active: true
    }
  ];
  res.json(services);
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email === 'customer@shop.com' && password === 'customer123') {
    res.json({
      message: 'Успешный вход',
      token: 'demo-token-12345',
      user: {
        id: 1,
        email: 'customer@shop.com',
        first_name: 'John',
        last_name: 'Doe',
        role_name: 'customer'
      }
    });
  } else {
    res.status(401).json({ 
      message: 'Неверный email или пароль' 
    });
  }
});

app.get('/api/auth/profile', (req, res) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (token === 'demo-token-12345') {
    res.json({
      id: 1,
      email: 'customer@shop.com',
      first_name: 'John',
      last_name: 'Doe',
      role_name: 'customer'
    });
  } else {
    res.status(401).json({ 
      message: 'Неавторизован' 
    });
  }
});

let cart = [];

app.get('/api/cart', (req, res) => {
  const cartItems = cart.map(item => ({
    ...item,
    service: {
      id: item.serviceId,
      name: getServiceName(item.serviceId),
      price: getServicePrice(item.serviceId)
    }
  }));
  res.json(cartItems);
});

app.post('/api/cart/add', (req, res) => {
  const { serviceId } = req.body;
  
  const existingItem = cart.find(item => item.serviceId === serviceId);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      serviceId,
      quantity: 1,
      addedAt: new Date()
    });
  }
  
  res.json({ 
    message: 'Услуга добавлена в корзину',
    cart: cart
  });
});

app.delete('/api/cart/remove/:serviceId', (req, res) => {
  const { serviceId } = req.params;
  cart = cart.filter(item => item.serviceId !== parseInt(serviceId));
  
  res.json({ 
    message: 'Услуга удалена из корзины'
  });
});

app.put('/api/cart/update/:serviceId', (req, res) => {
  const { serviceId } = req.params;
  const { quantity } = req.body;
  
  const item = cart.find(item => item.serviceId === parseInt(serviceId));
  
  if (item) {
    if (quantity < 1) {
      cart = cart.filter(item => item.serviceId !== parseInt(serviceId));
    } else {
      item.quantity = quantity;
    }
  }
  
  res.json({ 
    message: 'Корзина обновлена'
  });
});

app.delete('/api/cart/clear', (req, res) => {
  cart = [];
  res.json({ 
    message: 'Корзина очищена' 
  });
});

function getServiceName(serviceId) {
  const services = {
    1: 'Стрижка',
    2: 'Маникюр',
    3: 'Массаж'
  };
  return services[serviceId] || 'Услуга';
}

function getServicePrice(serviceId) {
  const prices = {
    1: 1500,
    2: 1200,
    3: 2000
  };
  return prices[serviceId] || 0;
}

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    message: 'Внутренняя ошибка сервера' 
  });
});

app.use('*', (req, res) => {
  res.status(404).json({ 
    message: 'Маршрут не найден' 
  });
});

app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на порту ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📍 Услуги: http://localhost:${PORT}/api/services`);
});