// URL del microservicio - Configura esta URL según tu entorno
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

/**
 * Función para autenticar usuario contra el microservicio
 * @param {string} usuario - Nombre de usuario
 * @param {string} contrasena - Contraseña del usuario
 * @returns {Promise} - Respuesta del servidor con el token
 */
export const autenticarUsuario = async (usuario, contrasena) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: usuario,
        password: contrasena
      })
    });

    // Si la respuesta no es exitosa (status 200-299)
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
      
      // Manejar diferentes códigos de error
      switch (response.status) {
        case 401:
          throw new Error('Usuario o contraseña incorrectos');
        case 404:
          throw new Error(errorData.message || 'Usuario no encontrado');
        case 500:
          throw new Error('Error en el servidor. Intente más tarde');
        default:
          throw new Error(errorData.mensaje || errorData.message || 'Error al iniciar sesión');
      }
    }

    // Obtener el token como string directamente
    const token = await response.text();
    
    // Validar que se recibió un token
    if (!token || token.trim() === '') {
      throw new Error('No se recibió un token válido del servidor');
    }
    
    // Retornar objeto con el token
    return { token };

  } catch (error) {
    // Si es un error de red o el servidor no responde
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('No se pudo conectar con el servidor. Verifique su conexión.');
    }
    
    // Re-lanzar el error para que lo maneje el componente
    throw error;
  }
};

/**
 * Función para cerrar sesión
 */
export const cerrarSesion = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
};

/**
 * Función para verificar si el usuario está autenticado
 * @returns {boolean}
 */
export const estaAutenticado = () => {
  const token = localStorage.getItem('token');
  return !!token;
};

/**
 * Función para obtener el token almacenado
 * @returns {string|null}
 */
export const obtenerToken = () => {
  return localStorage.getItem('token');
};
