import { obtenerToken } from './authService';

// URL del microservicio
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

/**
 * Obtener lista de productos disponibles
 * @param {boolean} active - Filtrar por productos activos (true) o inactivos (false). Si no se proporciona, obtiene todos.
 * @returns {Promise<Array>} - Lista de productos transformados
 */
export const obtenerProductos = async (active) => {
  try {
    const token = obtenerToken();
    
    console.log('🔍 DEBUG obtenerProductos - Parámetro recibido:', active);
    console.log('🔍 DEBUG obtenerProductos - Tipo de dato:', typeof active);
    
    // Construir URL condicionalmente con conversión explícita a string
    let url = `${API_URL}/products`;
    if (active === true) {
      url += '?active=true';
    } else if (active === false) {
      url += '?active=false';
    }
    
    console.log('🔍 DEBUG obtenerProductos - URL construida:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sesión expirada. Por favor inicie sesión nuevamente.');
      }
      throw new Error('Error al obtener productos');
    }

    const data = await response.json();
    
    console.log('🔍 DEBUG obtenerProductos - Respuesta del servidor:', data);
    console.log('🔍 DEBUG obtenerProductos - Total productos recibidos:', data.length);
    
    // Transformar la respuesta al formato esperado por el componente
    const productosTransformados = data.map(producto => ({
      id: producto.id,
      nombre: producto.name,
      descripcion: producto.description,
      precio: producto.price,
      stock: producto.productInventoryModel?.quantity || 0,
      active: producto.active
    }));
    
    return productosTransformados;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Obtener un producto por ID
 * @param {number} productId - ID del producto
 * @returns {Promise<Object>} - Datos del producto
 */
export const obtenerProductoPorId = async (productId) => {
  try {
    const response = await fetch(`${API_URL}/products/${productId}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Producto no encontrado');
      }
      throw new Error('Error al obtener producto');
    }

    const producto = await response.json();
    return producto;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Cambiar el estado activo/inactivo de un producto
 * @param {number} productId - ID del producto
 * @param {boolean} active - Estado activo (true) o inactivo (false)
 * @returns {Promise<Object>} - Respuesta del servidor
 */
export const cambiarEstadoProducto = async (productId, active) => {
  try {
    const token = obtenerToken();
    
    const response = await fetch(`${API_URL}/products/${productId}/active`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ active })
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sesión expirada. Por favor inicie sesión nuevamente.');
      }
      if (response.status === 404) {
        throw new Error('Producto no encontrado');
      }
      
      // Intentar obtener el mensaje de error del servidor
      const errorData = await response.json().catch(() => null);
      if (errorData && errorData.message) {
        throw new Error(errorData.message);
      }
      
      throw new Error('Error al cambiar el estado del producto');
    }

    const data = await response.json();
    return data;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Actualizar un producto
 * @param {number} productId - ID del producto
 * @param {Object} datosProducto - Datos del producto {name, description, price, stock, active}
 * @returns {Promise<Object>} - Respuesta del servidor
 */
export const actualizarProducto = async (productId, datosProducto) => {
  try {
    const token = obtenerToken();
    
    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(datosProducto)
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sesión expirada. Por favor inicie sesión nuevamente.');
      }
      if (response.status === 404) {
        throw new Error('Producto no encontrado');
      }
      
      // Intentar obtener el mensaje de error del servidor
      const errorData = await response.json().catch(() => null);
      if (errorData && errorData.message) {
        throw new Error(errorData.message);
      }
      
      throw new Error('Error al actualizar el producto');
    }

    const data = await response.json();
    return data;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Crear un nuevo producto
 * @param {Object} datosProducto - Datos del producto {name, description, price, stock, active}
 * @returns {Promise<Object>} - Respuesta del servidor
 */
export const crearProducto = async (datosProducto) => {
  try {
    const token = obtenerToken();
    
    const response = await fetch(`${API_URL}/products/new`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(datosProducto)
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sesión expirada. Por favor inicie sesión nuevamente.');
      }
      if (response.status === 400) {
        const errorData = await response.json().catch(() => null);
        if (errorData && errorData.message) {
          throw new Error(errorData.message);
        }
        throw new Error('Datos inválidos o producto ya existe');
      }
      
      // Intentar obtener el mensaje de error del servidor
      const errorData = await response.json().catch(() => null);
      if (errorData && errorData.message) {
        throw new Error(errorData.message);
      }
      
      throw new Error('Error al crear el producto');
    }

    const data = await response.json();
    return data;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};
