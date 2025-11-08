import React from 'react';
import { cerrarSesion } from '../services/authService';
import './Menu.css';

function Menu({ seccionActiva, cambiarSeccion, onLogout }) {
  
  const manejarCerrarSesion = () => {
    cerrarSesion();
    onLogout();
  };

  const opcionesMenu = [
    { id: 'ventas', nombre: 'Ventas', icono: '🛒' },
    { id: 'productos', nombre: 'Gestión de Productos', icono: '📦' },
    { id: 'perfil', nombre: 'Mi Perfil', icono: '👤' }
  ];

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h1>Sistema de Ventas</h1>
      </div>
      
      <nav className="menu-nav">
        {opcionesMenu.map(opcion => (
          <button
            key={opcion.id}
            className={`menu-item ${seccionActiva === opcion.id ? 'activo' : ''}`}
            onClick={() => cambiarSeccion(opcion.id)}
          >
            <span className="menu-icono">{opcion.icono}</span>
            <span className="menu-nombre">{opcion.nombre}</span>
          </button>
        ))}
      </nav>

      <button onClick={manejarCerrarSesion} className="btn-cerrar-sesion-menu">
        <span className="menu-icono">🚪</span>
        <span>Cerrar Sesión</span>
      </button>
    </div>
  );
}

export default Menu;
