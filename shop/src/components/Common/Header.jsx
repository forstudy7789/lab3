import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Header.css';

const Header = ({ user, onLogout }) => {
  const location = useLocation();

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <Link to="/">Магазин Услуг</Link>
        </div>
        
        <nav className="nav">
          <Link 
            to="/" 
            className={location.pathname === '/' ? 'active' : ''}
          >
            Услуги
          </Link>
          
          {user && (
            <Link 
              to="/cart" 
              className={location.pathname === '/cart' ? 'active' : ''}
            >
              Корзина
            </Link>
          )}
        </nav>

        <div className="user-section">
          {user ? (
            <div className="user-info">
              <span>Привет, {user.first_name}!</span>
              <button onClick={onLogout} className="logout-btn">
                Выйти
              </button>
            </div>
          ) : (
            <Link to="/login" className="login-btn">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;