import React, { useState, useEffect } from 'react';
import { obtenerProductos } from '../services/productosService';
import { realizarCompraMultiple } from '../services/ventasService';
import { cerrarSesion } from '../services/authService';
import './VentaProductos.css';

function VentaProductos({ onLogout }) {
  const [productos, setProductos] = useState([]);
  const [productosSeleccionados, setProductosSeleccionados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [usuarioLogueado, setUsuarioLogueado] = useState(null);

  // Cargar datos del usuario logueado y productos al montar el componente
  useEffect(() => {
    cargarUsuarioLogueado();
    cargarProductos();
  }, []);

  const cargarUsuarioLogueado = () => {
    try {
      const userData = localStorage.getItem('userData');
      if (userData) {
        const usuario = JSON.parse(userData);
        setUsuarioLogueado(usuario);
      }
    } catch (err) {
      console.error('Error al cargar datos del usuario:', err);
    }
  };

  const cargarProductos = async () => {
    try {
      setCargandoProductos(true);
      console.log('🛒 VentaProductos - Antes de llamar obtenerProductos con TRUE');
      const data = await obtenerProductos(true);
      console.log('🛒 VentaProductos - Productos recibidos:', data);
      setProductos(data);
    } catch (err) {
      setError('Error al cargar productos: ' + err.message);
    } finally {
      setCargandoProductos(false);
    }
  };

  const agregarProducto = () => {
    setProductosSeleccionados([
      ...productosSeleccionados,
      { productoId: '', nombre: '', cantidad: 1, precio: 0, stock: 0 }
    ]);
  };

  const eliminarProducto = (index) => {
    const nuevosProductos = productosSeleccionados.filter((_, i) => i !== index);
    setProductosSeleccionados(nuevosProductos);
  };

  const actualizarProducto = (index, campo, valor) => {
    const nuevosProductos = [...productosSeleccionados];
    
    if (campo === 'productoId') {
      const productoSeleccionado = productos.find(p => p.id === parseInt(valor));
      
      // Verificar si el producto no tiene stock
      if (productoSeleccionado && productoSeleccionado.stock === 0) {
        setError(`No se puede agregar "${productoSeleccionado.nombre}" porque no hay stock disponible`);
        setTimeout(() => setError(''), 3000);
        return;
      }

      // Verificar si el producto ya está en la lista
      const productoYaSeleccionado = productosSeleccionados.some(
        (item, idx) => idx !== index && item.productoId === valor
      );

      if (productoYaSeleccionado && valor !== '') {
        setError(`El producto "${productoSeleccionado?.nombre}" ya está en la lista`);
        setTimeout(() => setError(''), 3000); // Limpiar mensaje después de 3 segundos
        return;
      }

      setError(''); // Limpiar error si todo está bien
      
      if (productoSeleccionado) {
        nuevosProductos[index] = {
          ...nuevosProductos[index],
          productoId: valor,
          nombre: productoSeleccionado.nombre,
          precio: productoSeleccionado.precio,
          stock: productoSeleccionado.stock
        };
      }
    } else {
      nuevosProductos[index][campo] = valor;
    }
    
    setProductosSeleccionados(nuevosProductos);
  };

  const calcularTotal = () => {
    return productosSeleccionados.reduce((total, item) => {
      return total + (item.precio * item.cantidad);
    }, 0);
  };

  const manejarCompra = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    // Validar que haya un usuario logueado
    if (!usuarioLogueado) {
      setError('No se pudo obtener la información del usuario logueado');
      return;
    }

    if (productosSeleccionados.length === 0) {
      setError('Debe agregar al menos un producto');
      return;
    }

    // Validar que todos los productos tengan datos completos
    for (let i = 0; i < productosSeleccionados.length; i++) {
      const item = productosSeleccionados[i];
      if (!item.productoId) {
        setError(`Seleccione un producto en la línea ${i + 1}`);
        return;
      }
      if (item.cantidad <= 0) {
        setError(`La cantidad debe ser mayor a 0 en la línea ${i + 1}`);
        return;
      }
      if (item.cantidad > item.stock) {
        setError(`Stock insuficiente para ${item.nombre}. Stock disponible: ${item.stock}`);
        return;
      }
    }

    setCargando(true);

    try {
      const datosVenta = {
        userId: usuarioLogueado.id,
        productos: productosSeleccionados.map(item => ({
          productoId: parseInt(item.productoId),
          cantidad: parseInt(item.cantidad)
        }))
      };

      const resultado = await realizarCompraMultiple(datosVenta);
      console.log('Respuesta del servidor:', resultado);
      setMensaje(`¡Venta realizada exitosamente! Total: $${calcularTotal().toFixed(2)}`);
      
      // Limpiar formulario
      setProductosSeleccionados([]);
      
      // Recargar productos para actualizar stock
      await cargarProductos();

    } catch (err) {
      console.error('Error al realizar la venta:', err);
      setError(err.message || 'Error al realizar la venta');
    } finally {
      setCargando(false);
    }
  };

  const manejarCerrarSesion = () => {
    cerrarSesion();
    onLogout();
  };

  return (
    <div className="venta-container">
      <div className="venta-content">
        {cargandoProductos ? (
          <div className="loading">Cargando productos...</div>
        ) : (
          <form onSubmit={manejarCompra} className="venta-form">
            {/* Información del Usuario Logueado */}
            {usuarioLogueado && (
              <div className="seccion-usuario-logueado">
                <h2>Compra para:</h2>
                <div className="usuario-info-compra">
                  <span className="usuario-nombre-completo">
                    {usuarioLogueado.firstName || ''} {usuarioLogueado.lastName || ''} {usuarioLogueado.middleName || ''}
                  </span>
                  <span className="usuario-username">@{usuarioLogueado.userName}</span>
                </div>
              </div>
            )}

            {/* Sección Productos */}
            <div className="seccion-productos">
              <div className="productos-header">
                <h2>Productos</h2>
                <button
                  type="button"
                  onClick={agregarProducto}
                  className="btn-agregar"
                  disabled={cargando}
                >
                  + Agregar Producto
                </button>
              </div>

              {productosSeleccionados.length === 0 ? (
                <p className="mensaje-vacio">No hay productos agregados. Haga clic en "Agregar Producto"</p>
              ) : (
                <div className="productos-lista">
                  {productosSeleccionados.map((item, index) => (
                    <div key={index} className="producto-item">
                      <div className="producto-numero">{index + 1}</div>
                      
                      <div className="producto-select">
                        <label>Producto:</label>
                        <select
                          value={item.productoId}
                          onChange={(e) => actualizarProducto(index, 'productoId', e.target.value)}
                          disabled={cargando}
                        >
                          <option value="">Seleccione un producto</option>
                          {productos.map((prod) => (
                            <option key={prod.id} value={prod.id}>
                              {prod.nombre} - ${prod.precio} (Stock: {prod.stock})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="producto-cantidad">
                        <label>Cantidad:</label>
                        <input
                          type="number"
                          min="1"
                          max={item.stock || 999}
                          value={item.cantidad}
                          onChange={(e) => actualizarProducto(index, 'cantidad', parseInt(e.target.value) || 1)}
                          disabled={cargando || !item.productoId}
                        />
                      </div>

                      <div className="producto-subtotal">
                        <label>Subtotal:</label>
                        <span className="subtotal-valor">
                          ${(item.precio * item.cantidad).toFixed(2)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => eliminarProducto(index)}
                        className="btn-eliminar"
                        disabled={cargando}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Total y Mensajes */}
            {productosSeleccionados.length > 0 && (
              <div className="seccion-total">
                <h3>Total: ${calcularTotal().toFixed(2)}</h3>
              </div>
            )}

            {error && <div className="mensaje-error">{error}</div>}
            {mensaje && <div className="mensaje-exito">{mensaje}</div>}

            {/* Botón de Compra */}
            <button
              type="submit"
              className="btn-comprar"
              disabled={cargando || productosSeleccionados.length === 0}
            >
              {cargando ? 'Procesando...' : 'Realizar Compra'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default VentaProductos;
