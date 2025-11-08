import React, { useState } from 'react';
import { crearProducto } from '../services/productosService';
import './ModalProducto.css';

function CrearProducto({ isOpen, onClose, onProductoCreado }) {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [productoNuevo, setProductoNuevo] = useState({
    name: '',
    description: '',
    price: '',
    stock: 0,
    active: true
  });

  const handleInputChange = (campo, valor) => {
    setProductoNuevo({
      ...productoNuevo,
      [campo]: valor
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!productoNuevo.name.trim()) {
      setError('El nombre es requerido');
      return;
    }
    if (!productoNuevo.description.trim()) {
      setError('La descripción es requerida');
      return;
    }
    if (!productoNuevo.price || parseFloat(productoNuevo.price) <= 0) {
      setError('El precio debe ser mayor a 0');
      return;
    }
    if (productoNuevo.stock < 0) {
      setError('El stock no puede ser negativo');
      return;
    }

    try {
      setGuardando(true);
      setError('');
      
      const datosCrear = {
        name: productoNuevo.name,
        description: productoNuevo.description,
        price: productoNuevo.price,
        stock: parseInt(productoNuevo.stock),
        active: productoNuevo.active
      };
      
      await crearProducto(datosCrear);
      
      // Limpiar formulario
      setProductoNuevo({
        name: '',
        description: '',
        price: '',
        stock: 0,
        active: true
      });
      
      // Notificar al componente padre
      if (onProductoCreado) {
        onProductoCreado('Producto creado exitosamente');
      }
      
      onClose();
      
    } catch (err) {
      setError(err.message || 'Error al crear producto');
    } finally {
      setGuardando(false);
    }
  };

  const handleClose = () => {
    setProductoNuevo({
      name: '',
      description: '',
      price: '',
      stock: 0,
      active: true
    });
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Nuevo Producto</h2>
          <button className="btn-cerrar-modal" onClick={handleClose}>✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="form-producto">
          <div className="form-group">
            <label htmlFor="name">Nombre del Producto *</label>
            <input
              type="text"
              id="name"
              value={productoNuevo.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              disabled={guardando}
              placeholder="Nombre del producto"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Descripción *</label>
            <textarea
              id="description"
              value={productoNuevo.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              disabled={guardando}
              rows="3"
              placeholder="Descripción del producto"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Precio *</label>
              <input
                type="number"
                id="price"
                step="0.01"
                value={productoNuevo.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                disabled={guardando}
                placeholder="0.00"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stock">Stock *</label>
              <input
                type="number"
                id="stock"
                value={productoNuevo.stock}
                onChange={(e) => handleInputChange('stock', e.target.value)}
                disabled={guardando}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={productoNuevo.active}
                onChange={(e) => handleInputChange('active', e.target.checked)}
                disabled={guardando}
              />
              <span>Producto Activo</span>
            </label>
          </div>

          {error && <div className="mensaje-error">{error}</div>}

          <div className="modal-footer">
            <button
              type="button"
              className="btn-cancelar"
              onClick={handleClose}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-guardar"
              disabled={guardando}
            >
              {guardando ? 'Creando...' : 'Crear Producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CrearProducto;
