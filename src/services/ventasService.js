import { obtenerToken } from './authService';

// URL del microservicio
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

/**
 * Realizar una compra múltiple de productos
 * @param {Object} datosVenta - Datos de la venta con userId e items
 * @param {number} datosVenta.userId - ID del usuario que realiza la compra
 * @param {Array} datosVenta.productos - Array de productos con productoId y cantidad
 * @returns {Promise<Object>} - Respuesta del servidor con detalles de la compra
 */
export const realizarCompraMultiple = async (datosVenta) => {
  try {
    const token = obtenerToken();
    
    // Construir el objeto en el formato requerido por el endpoint
    const body = {
      userId: datosVenta.userId,
      items: datosVenta.productos.map(item => ({
        productId: item.productoId,
        quantity: item.cantidad
      }))
    };
    
    console.log('Enviando compra al servidor:', body);
    
    const response = await fetch(`${API_URL}/sales/buy-multiple`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      let errorData = {};
      
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = {};
      }

      // Si viene el formato de error con errorCode y message
      if (errorData.errorCode && errorData.message) {
        throw new Error(errorData.message);
      }

      if (response.status === 401) {
        throw new Error('Sesión expirada. Por favor inicie sesión nuevamente.');
      }

      if (response.status === 400) {
        throw new Error(errorData.message || 'Datos de venta inválidos');
      }

      if (response.status === 404) {
        throw new Error(errorData.message || 'Producto no encontrado');
      }

      throw new Error(errorData.message || 'Error al realizar la venta');
    }

    const data = await response.json();
    console.log('Respuesta del servidor:', data);
    return data;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Obtener historial de ventas de un usuario
 * @param {number} userId - ID del usuario
 * @returns {Promise<Array>} - Lista de ventas del usuario
 */
export const obtenerHistorialVentas = async (userId) => {
  try {
    const token = obtenerToken();
    
    const response = await fetch(`${API_URL}/ventas/usuario/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        return []; // No hay ventas para este usuario
      }
      throw new Error('Error al obtener historial de ventas');
    }

    const ventas = await response.json();
    return ventas;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Obtener detalles de una venta específica
 * @param {number} ventaId - ID de la venta
 * @returns {Promise<Object>} - Detalles de la venta
 */
export const obtenerDetalleVenta = async (ventaId) => {
  try {
    const token = obtenerToken();
    
    const response = await fetch(`${API_URL}/ventas/${ventaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Venta no encontrada');
      }
      throw new Error('Error al obtener detalle de venta');
    }

    const venta = await response.json();
    return venta;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};
