import React, { useState, useEffect } from 'react';
import CartItem from '../components/Cart/CartItem';
import { cartAPI } from '../services/api';
import './Cart.css';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      setCartLoading(true);
      const response = await cartAPI.getCart();
      setCartItems(response.data);
    } catch (error) {
      console.error('Error loading cart:', error);
      alert('Ошибка загрузки корзины');
    } finally {
      setCartLoading(false);
    }
  };

  const removeFromCart = async (serviceId) => {
    try {
      await cartAPI.removeFromCart(serviceId);
      setCartItems(items => items.filter(item => item.service.id !== serviceId));
    } catch (error) {
      console.error('Error removing from cart:', error);
      alert('Ошибка при удалении из корзины');
    }
  };

  const updateQuantity = async (serviceId, newQuantity) => {
    try {
      if (newQuantity < 1) {
        await removeFromCart(serviceId);
        return;
      }
      
      await cartAPI.updateCartItem(serviceId, newQuantity);
      setCartItems(items => 
        items.map(item => 
          item.service.id === serviceId 
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    } catch (error) {
      console.error('Error updating quantity:', error);
      alert('Ошибка при обновлении количества');
    }
  };

  const totalAmount = cartItems.reduce(
    (total, item) => total + (item.service.price * item.quantity), 
    0
  );

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity, 
    0
  );

  const handleCheckout = async () => {
    setLoading(true);
    try {
      await cartAPI.clearCart();
      alert('Заказ оформлен успешно!');
      setCartItems([]);
    } catch (error) {
      console.error('Error during checkout:', error);
      alert('Ошибка при оформлении заказа');
    } finally {
      setLoading(false);
    }
  };

  if (cartLoading) {
    return (
      <div className="cart">
        <h1>Корзина</h1>
        <div className="loading">Загрузка корзины...</div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart">
        <h1>Корзина</h1>
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <p>Ваша корзина пуста</p>
          <p>Добавьте услуги из каталога</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1>Корзина</h1>
      
      <div className="cart-content">
        <div className="cart-items">
          {cartItems.map(item => (
            <CartItem
              key={item.service.id}
              item={item}
              onRemove={removeFromCart}
              onUpdateQuantity={updateQuantity}
            />
          ))}
        </div>
        
        <div className="cart-summary">
          <h3>Сводка заказа</h3>
          <div className="summary-row">
            <span>Количество услуг:</span>
            <span>{totalItems}</span>
          </div>
          <div className="summary-row">
            <span>Позиций в корзине:</span>
            <span>{cartItems.length}</span>
          </div>
          <div className="summary-row">
            <span>Общая сумма:</span>
            <span>{totalAmount} ₽</span>
          </div>
          <button 
            className="checkout-btn"
            onClick={handleCheckout}
            disabled={loading}
          >
            {loading ? 'Оформление...' : `Оформить заказ - ${totalAmount} ₽`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;