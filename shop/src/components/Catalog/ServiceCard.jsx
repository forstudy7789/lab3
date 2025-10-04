import React from 'react';
import './ServiceCard.css';

const ServiceCard = ({ service, onAddToCart, isAuthenticated }) => {
  return (
    <div className="service-card">
      <div className="service-info">
        <h3 className="service-name">{service.name}</h3>
        <p className="service-description">{service.description}</p>
        <div className="service-details">
          <span className="duration">{service.duration} мин.</span>
          <span className="price">{service.price} ₽</span>
        </div>
      </div>
      <button 
        className={`add-to-cart-btn ${!isAuthenticated ? 'disabled' : ''}`}
        onClick={() => onAddToCart(service.id)}
        disabled={!isAuthenticated}
      >
        {isAuthenticated ? 'Добавить в корзину' : 'Войдите для заказа'}
      </button>
    </div>
  );
};

export default ServiceCard;