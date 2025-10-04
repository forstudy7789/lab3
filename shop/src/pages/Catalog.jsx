import React, { useState, useEffect } from 'react';
import ServiceCard from '../components/Catalog/ServiceCard';
import { servicesAPI, cartAPI } from '../services/api';
import './Catalog.css';

const Catalog = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadServices();
    checkAuth();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem('authToken');
    if (token) {
      setUser({ id: 1 });
    }
  };

  const loadServices = async () => {
    try {
      setLoading(true);
      const response = await servicesAPI.getAll();
      setServices(response.data);
    } catch (err) {
      setError('Ошибка загрузки услуг');
      console.error('Error loading services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (serviceId) => {
    if (!user) {
      alert('Для добавления в корзину необходимо авторизоваться');
      return;
    }

    try {
      await cartAPI.addToCart(serviceId);
      alert('Услуга добавлена в корзину!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Ошибка при добавлении в корзину');
    }
  };

  if (loading) {
    return (
      <div className="catalog">
        <div className="loading">Загрузка услуг...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="catalog">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="catalog">
      <h1>Наши услуги</h1>
      <div className="catalog-content">
        {!user && (
          <div className="auth-warning">
            <p>Авторизуйтесь, чтобы добавлять услуги в корзину</p>
          </div>
        )}
        <div className="services-grid">
          {services.map(service => (
            <ServiceCard
              key={service.id}
              service={service}
              onAddToCart={handleAddToCart}
              isAuthenticated={!!user}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Catalog;