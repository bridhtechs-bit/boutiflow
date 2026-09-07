import React from 'react';
import { NavLink } from 'react-router-dom';

export const BottomNavigation = () => {
  const navItems = [
    { to: '/dashboard', label: 'Accueil', icon: 'bi-house-door-fill' },
    { to: '/sales', label: 'Ventes', icon: 'bi-cart-check-fill' },
    { to: '/products', label: 'Produits', icon: 'bi-grid-fill' },
    { to: '/customers', label: 'Crédits', icon: 'bi-people-fill' },
    { to: '/shop', label: 'Boutique', icon: 'bi-shop' }
  ];

  return (
    <nav className="bf-bottom-nav" aria-label="Navigation principale mobile">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `bf-nav-item bf-touch-target ${isActive ? 'active' : ''}`
          }
          aria-label={item.label}
        >
          <i className={`bi ${item.icon}`} aria-hidden="true"></i>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
