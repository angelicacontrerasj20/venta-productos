// URL del microservicio
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

/**
 * Obtener el token de autenticación
 */
const obtenerToken = () => {
  return localStorage.getItem('token');
};

/**
 * Buscar usuarios por texto
 * @param {string} searchText - Texto de búsqueda
 * @returns {Promise<Array>} - Lista de usuarios encontrados
 */
export const buscarUsuarios = async (searchText) => {
  try {
    if (!searchText.trim()) {
      throw new Error('Ingrese el nombre del cliente');
    }

    const params = new URLSearchParams();
    params.append('searchText', searchText.trim());

    const response = await fetch(`${API_URL}/users/search-like?${params.toString()}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('No se encontraron usuarios con ese criterio de búsqueda');
      }
      throw new Error('Error al buscar usuario');
    }

    const usuarios = await response.json();
    
    // Verificar si la respuesta es un array o un solo objeto
    if (Array.isArray(usuarios)) {
      if (usuarios.length === 0) {
        throw new Error('No se encontraron usuarios con ese criterio de búsqueda');
      }
      return usuarios;
    } else {
      // Si es un solo usuario, ponerlo en un array
      return [usuarios];
    }

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Obtener un usuario por ID
 * @param {number} userId - ID del usuario
 * @returns {Promise<Object>} - Datos del usuario
 */
export const obtenerUsuarioPorId = async (userId) => {
  try {
    const response = await fetch(`${API_URL}/users/${userId}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      throw new Error('Error al obtener usuario');
    }

    const usuario = await response.json();
    return usuario;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Obtener un usuario por username
 * @param {string} username - Username del usuario
 * @returns {Promise<Object>} - Datos del usuario
 */
export const obtenerUsuarioPorUsername = async (username) => {
  try {
    const response = await fetch(`${API_URL}/users/username/${username}`);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      throw new Error('Error al obtener usuario');
    }

    const usuario = await response.json();
    return usuario;

  } catch (error) {
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor.');
    }
    throw error;
  }
};

/**
 * Actualizar datos de un usuario
 * @param {Object} datosUsuario - Datos del usuario {id, firstName, lastName, middleName, dateOfBirth, gender, stateOfBirth}
 * @returns {Promise<Object>} - Respuesta del servidor
 */
export const actualizarUsuario = async (datosUsuario) => {
  try {
    const token = obtenerToken();
    
    const response = await fetch(`${API_URL}/users/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosUsuario)
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sesión expirada. Por favor inicie sesión nuevamente.');
      }
      if (response.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      
      // Intentar obtener el mensaje de error del servidor
      const errorData = await response.json().catch(() => null);
      if (errorData && errorData.message) {
        throw new Error(errorData.message);
      }
      
      throw new Error('Error al actualizar usuario');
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
 * Cambiar contraseña de un usuario
 * @param {number} userId - ID del usuario
 * @param {Object} datosPassword - Datos de contraseña {currentPassword, newPassword}
 * @returns {Promise<Object>} - Respuesta del servidor
 */
export const cambiarContrasena = async (userId, datosPassword) => {
  try {
    const token = obtenerToken();
    
    const response = await fetch(`${API_URL}/users/${userId}/password`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosPassword)
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sesión expirada o contraseña actual incorrecta.');
      }
      if (response.status === 404) {
        throw new Error('Usuario no encontrado');
      }
      
      // Intentar obtener el mensaje de error del servidor
      const errorData = await response.json().catch(() => null);
      if (errorData && errorData.message) {
        throw new Error(errorData.message);
      }
      
      throw new Error('Error al cambiar contraseña');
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
 * Registrar un nuevo usuario
 * @param {Object} datosUsuario - Datos del usuario {userName, password, firstName, lastName, middleName, dateOfBirth, gender, stateOfBirth}
 * @returns {Promise<Object>} - Respuesta del servidor
 */
export const registrarUsuario = async (datosUsuario) => {
  try {
    const response = await fetch(`${API_URL}/users/new`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosUsuario)
    });

    if (!response.ok) {
      if (response.status === 400) {
        const errorData = await response.json().catch(() => null);
        if (errorData && errorData.message) {
          throw new Error(errorData.message);
        }
        throw new Error('Datos inválidos o usuario ya existe');
      }
      
      // Intentar obtener el mensaje de error del servidor
      const errorData = await response.json().catch(() => null);
      if (errorData && errorData.message) {
        throw new Error(errorData.message);
      }
      
      throw new Error('Error al registrar usuario');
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
