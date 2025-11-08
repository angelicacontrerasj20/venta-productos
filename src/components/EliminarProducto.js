import React, { useState } from 'react';
import './EliminarProducto.css';

function EliminarProducto({ producto, onProductoEliminado }) {
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState('');

  const abrirConfirmacion = (e) => {
    e.stopPropagation();
    setMostrarConfirmacion(true);
    setError('');
  };

  const cerrarConfirmacion = () => {
    setMostrarConfirmacion(false);
    setError('');
  };

  const confirmarEliminacion = async (e) => {
    e.stopPropagation();
    
    try {
      setEliminando(true);
      setError('');

      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No hay sesión activa');
      }

      const response = await fetch(`http://localhost:8080/products/${producto.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al eliminar el producto');
      }

      // Notificar al componente padre que se eliminó el producto
      if (onProductoEliminado) {
        onProductoEliminado();
      }

      cerrarConfirmacion();

    } catch (err) {
      console.error('Error al eliminar producto:', err);
      setError(err.message);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <>
      <button 
        className="btn-eliminar-card"
        onClick={abrirConfirmacion}
        title="Eliminar producto"
        disabled={eliminando}
      >
        ✕
      </button>

      {mostrarConfirmacion && (
        <div className="modal-overlay" onClick={cerrarConfirmacion}>
          <div className="modal-confirmacion" onClick={(e) => e.stopPropagation()}>
            <div className="confirmacion-header">
              <h3>⚠️ Confirmar Eliminación</h3>
              <button className="btn-cerrar" onClick={cerrarConfirmacion}>✕</button>
            </div>
            
            <div className="confirmacion-body">
              <p>¿Estás seguro de que deseas eliminar este producto?</p>
              <div className="producto-info">
                <strong>{producto.nombre}</strong>
                <p>{producto.descripcion}</p>
              </div>
              <p className="advertencia">Esta acción no se puede deshacer.</p>
            </div>

            {error && <div className="mensaje-error">{error}</div>}

            <div className="confirmacion-footer">
              <button
                className="btn-cancelar"
                onClick={cerrarConfirmacion}
                disabled={eliminando}
              >
                Cancelar
              </button>
              <button
                className="btn-eliminar-confirmar"
                onClick={confirmarEliminacion}
                disabled={eliminando}
              >
                {eliminando ? 'Eliminando...' : 'Eliminar Producto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default EliminarProducto;
