import React from 'react';
import './CartItem.css';

const CartItem = ({ item, onRemove, onUpdateQuantity }) => {
  const totalPrice = item.service.price * item.quantity;

  return (
    <div className="cart-item">
      <div className="item-info">
        <h4 className="item-name">{item.service.name}</h4>
        <p className="item-description">{item.service.description}</p>
        <p className="item-price">Цена: {item.service.price} ₽</p>
      </div>
      
      <div className="item-controls">
        <div className="quantity-controls">
          <button 
            onClick={() => onUpdateQuantity(item.service.id, item.quantity - 1)}
            className="quantity-btn"
            aria-label="Уменьшить количество"
          >
            -
          </button>
          <span className="quantity">{item.quantity}</span>
          <button 
            onClick={() => onUpdateQuantity(item.service.id, item.quantity + 1)}
            className="quantity-btn"
            aria-label="Увеличить количество"
          >
            +
          </button>
        </div>
        
        <div className="item-total">
          {totalPrice} ₽
        </div>
        
        <button 
          onClick={() => onRemove(item.service.id)}
          className="remove-btn"
          aria-label="Удалить из корзины"
        >
          Удалить
        </button>
      </div>
    </div>
  );
};

export default CartItem;