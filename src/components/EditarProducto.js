import React, { useState, useEffect } from 'react';
import { actualizarProducto } from '../services/productosService';
import './ModalProducto.css';

function EditarProducto({ isOpen, onClose, producto, onProductoActualizado }) {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [productoEditar, setProductoEditar] = useState(null);

  useEffect(() => {
    if (producto) {
      setProductoEditar({
        id: producto.id,
        name: producto.nombre,
        description: producto.descripcion,
        price: producto.precio.toString(),
        stock: producto.stock,
        active: producto.active
      });
    }
  }, [producto]);

  const handleInputChange = (campo, valor) => {
    setProductoEditar({
      ...productoEditar,
      [campo]: valor
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!productoEditar.description.trim()) {
      setError('La descripción es requerida');
      return;
    }
    if (!productoEditar.price || parseFloat(productoEditar.price) <= 0) {
      setError('El precio debe ser mayor a 0');
      return;
    }
    if (productoEditar.stock < 0) {
      setError('El stock no puede ser negativo');
      return;
    }

    try {
      setGuardando(true);
      setError('');
      
      const datosActualizar = {
        name: productoEditar.name,
        description: productoEditar.description,
        price: productoEditar.price,
        stock: parseInt(productoEditar.stock),
        active: productoEditar.active
      };
      
      await actualizarProducto(productoEditar.id, datosActualizar);
      
      // Notificar al componente padre
      if (onProductoActualizado) {
        onProductoActualizado('Producto actualizado exitosamente');
      }
      
      onClose();
      
    } catch (err) {
      setError(err.message || 'Error al actualizar producto');
    } finally {
      setGuardando(false);
    }
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  if (!isOpen || !productoEditar) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Editar Producto</h2>
          <button className="btn-cerrar-modal" onClick={handleClose}>✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="form-producto">
          <div className="form-group">
            <label htmlFor="name">Nombre del Producto</label>
            <input
              type="text"
              id="name"
              value={productoEditar.name}
              disabled={true}
              className="input-readonly"
              readOnly
            />
            <small className="campo-info">El nombre no se puede modificar</small>
          </div>

          <div className="form-group">
            <label htmlFor="description">Descripción *</label>
            <textarea
              id="description"
              value={productoEditar.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              disabled={guardando}
              rows="3"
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
                value={productoEditar.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                disabled={guardando}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="stock">Stock *</label>
              <input
                type="number"
                id="stock"
                value={productoEditar.stock}
                onChange={(e) => handleInputChange('stock', e.target.value)}
                disabled={guardando}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={productoEditar.active}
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
              {guardando ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditarProducto;
