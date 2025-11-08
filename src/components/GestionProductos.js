import React, { useState, useEffect } from 'react';
import { obtenerProductos, cambiarEstadoProducto } from '../services/productosService';
import CrearProducto from './CrearProducto';
import EditarProducto from './EditarProducto';
import EliminarProducto from './EliminarProducto';
import './GestionProductos.css';

function GestionProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [cambiandoEstado, setCambiandoEstado] = useState(null);
  const [modalEditar, setModalEditar] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [modalNuevo, setModalNuevo] = useState(false);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      setCargando(true);
      console.log('📦 GestionProductos - Antes de llamar obtenerProductos SIN parámetro');
      const data = await obtenerProductos();
      console.log('📦 GestionProductos - Productos recibidos:', data);
      setProductos(data);
    } catch (err) {
      setError('Error al cargar productos: ' + err.message);
    } finally {
      setCargando(false);
    }
  };

  const productosFiltrados = productos.filter(producto =>
    producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    producto.descripcion.toLowerCase().includes(busqueda.toLowerCase())
  );

  const toggleEstadoProducto = async (productoId, estadoActual) => {
    try {
      setCambiandoEstado(productoId);
      setError('');
      setMensaje('');
      
      const nuevoEstado = !estadoActual;
      await cambiarEstadoProducto(productoId, nuevoEstado);
      
      setMensaje(`Producto ${nuevoEstado ? 'activado' : 'desactivado'} exitosamente`);
      setTimeout(() => setMensaje(''), 3000);
      
      // Recargar la lista de productos
      await cargarProductos();
      
    } catch (err) {
      setError('Error al cambiar estado: ' + err.message);
      setTimeout(() => setError(''), 5000);
    } finally {
      setCambiandoEstado(null);
    }
  };

  const abrirModalEditar = (producto) => {
    setProductoEditar({
      id: producto.id,
      name: producto.nombre,
      description: producto.descripcion,
      price: producto.precio.toString(),
      stock: producto.stock,
      active: producto.active
    });
    setModalEditar(true);
    setError('');
    setMensaje('');
  };

  const cerrarModalEditar = () => {
    setModalEditar(false);
    setProductoEditar(null);
  };

  const handleProductoActualizado = async () => {
    setMensaje('Producto actualizado exitosamente');
    setTimeout(() => setMensaje(''), 3000);
    await cargarProductos();
  };

  const abrirModalNuevo = () => {
    setModalNuevo(true);
    setError('');
    setMensaje('');
  };

  const cerrarModalNuevo = () => {
    setModalNuevo(false);
  };

  const handleProductoCreado = async () => {
    setMensaje('Producto creado exitosamente');
    setTimeout(() => setMensaje(''), 3000);
    await cargarProductos();
  };

  const handleProductoEliminado = async () => {
    setMensaje('Producto eliminado exitosamente');
    setTimeout(() => setMensaje(''), 3000);
    await cargarProductos();
  };

  return (
    <div className="gestion-container">
      <div className="gestion-header">
        <h2>Gestión de Productos</h2>
        <div className="header-buttons">
          <button className="btn-nuevo" onClick={abrirModalNuevo}>
            ➕ Nuevo Producto
          </button>
          <button className="btn-actualizar" onClick={cargarProductos}>
            🔄 Actualizar Lista
          </button>
        </div>
      </div>

      <div className="busqueda-productos">
        <input
          type="text"
          placeholder="Buscar productos por nombre o descripción..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="input-busqueda"
        />
      </div>

      {error && <div className="mensaje-error">{error}</div>}
      {mensaje && <div className="mensaje-exito">{mensaje}</div>}

      {cargando ? (
        <div className="loading">Cargando productos...</div>
      ) : (
        <div className="productos-grid">
          {productosFiltrados.length === 0 ? (
            <p className="sin-resultados">No se encontraron productos</p>
          ) : (
            productosFiltrados.map((producto) => (
              <div key={producto.id} className={`producto-card ${!producto.active ? 'producto-inactivo' : ''}`}>
                <EliminarProducto 
                  producto={producto}
                  onProductoEliminado={handleProductoEliminado}
                />
                <div className="producto-card-header">
                  <h3>{producto.nombre}</h3>
                  <div className="badges">
                    <span 
                      className={`badge-estado ${producto.active ? 'activo' : 'inactivo'} ${cambiandoEstado === producto.id ? 'procesando' : ''}`}
                      onClick={() => toggleEstadoProducto(producto.id, producto.active)}
                      style={{ cursor: cambiandoEstado === producto.id ? 'not-allowed' : 'pointer' }}
                      title={cambiandoEstado === producto.id ? 'Procesando...' : (producto.active ? 'Click para desactivar' : 'Click para activar')}
                    >
                      {cambiandoEstado === producto.id 
                        ? '⏳ Procesando...' 
                        : producto.active 
                          ? '✓ Activo' 
                          : '✕ Inactivo'
                      }
                    </span>
                    <span className={`badge-stock ${producto.stock === 0 ? 'sin-stock' : 'con-stock'}`}>
                      Stock: {producto.stock}
                    </span>
                  </div>
                </div>
                <div className="producto-card-body">
                  <p className="producto-descripcion">{producto.descripcion}</p>
                  <p className="producto-precio">${producto.precio.toFixed(2)}</p>
                </div>
                <div className="producto-card-footer">
                  <button 
                    className="btn-editar" 
                    onClick={() => abrirModalEditar(producto)}
                    title="Editar producto"
                  >
                    ✏️ Editar
                  </button>
                  <button className="btn-ver-detalle" title="Ver detalles">
                    👁️ Ver Más
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modales usando componentes separados */}
      <EditarProducto
        isOpen={modalEditar}
        onClose={cerrarModalEditar}
        producto={productoEditar}
        onProductoActualizado={handleProductoActualizado}
      />

      <CrearProducto
        isOpen={modalNuevo}
        onClose={cerrarModalNuevo}
        onProductoCreado={handleProductoCreado}
      />
    </div>
  );
}

export default GestionProductos;
