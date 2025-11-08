import React, { useState } from 'react';
import { autenticarUsuario } from '../services/authService';
import { obtenerUsuarioPorUsername, registrarUsuario } from '../services/usuariosService';
import './Login.css';

function Login({ onLoginExitoso }) {
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [modoRegistro, setModoRegistro] = useState(false);
  
  // Estados para registro
  const [datosRegistro, setDatosRegistro] = useState({
    userName: '',
    password: '',
    confirmarPassword: '',
    firstName: '',
    lastName: '',
    middleName: '',
    dateOfBirth: '',
    gender: '',
    stateOfBirth: ''
  });

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    // Validaciones básicas
    if (!usuario.trim() || !contrasena.trim()) {
      setError('Por favor complete todos los campos');
      return;
    }

    setCargando(true);

    try {
      const respuesta = await autenticarUsuario(usuario, contrasena);
      
      // Si la autenticación es exitosa
      console.log('Usuario autenticado:', respuesta);
      
      // Guardar el token
      if (respuesta.token) {
        localStorage.setItem('token', respuesta.token);
      }
      
      // Obtener los datos completos del usuario
      try {
        const datosUsuario = await obtenerUsuarioPorUsername(usuario);
        console.log('Datos del usuario:', datosUsuario);
        
        // Guardar los datos del usuario en localStorage
        localStorage.setItem('userData', JSON.stringify(datosUsuario));
        localStorage.setItem('username', usuario);
      } catch (userError) {
        console.error('Error al obtener datos del usuario:', userError);
        // Continuar con el login aunque falle la obtención de datos adicionales
      }
      
      // Llamar al callback para indicar login exitoso
      if (onLoginExitoso) {
        onLoginExitoso();
      }
      
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión. Por favor intente nuevamente.');
      console.error('Error de autenticación:', err);
    } finally {
      setCargando(false);
    }
  };

  const manejarCambioRegistro = (e) => {
    setDatosRegistro({
      ...datosRegistro,
      [e.target.name]: e.target.value
    });
  };

  const manejarRegistro = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    // Validaciones de campos requeridos
    if (!datosRegistro.userName.trim()) {
      setError('El usuario es requerido');
      return;
    }
    if (!datosRegistro.password) {
      setError('La contraseña es requerida');
      return;
    }
    if (!datosRegistro.firstName.trim() || !datosRegistro.lastName.trim()) {
      setError('El nombre y apellido paterno son requeridos');
      return;
    }

    // Validaciones de longitud máxima
    if (datosRegistro.userName.length > 15) {
      setError('El nombre de usuario no puede exceder 15 caracteres');
      return;
    }
    if (datosRegistro.password.length > 15) {
      setError('La contraseña no puede exceder 15 caracteres');
      return;
    }
    if (datosRegistro.firstName.length > 50) {
      setError('El primer nombre no puede exceder 50 caracteres');
      return;
    }
    if (datosRegistro.lastName.length > 50) {
      setError('El apellido paterno no puede exceder 50 caracteres');
      return;
    }
    if (datosRegistro.middleName && datosRegistro.middleName.length > 50) {
      setError('El apellido materno no puede exceder 50 caracteres');
      return;
    }
    if (datosRegistro.stateOfBirth && datosRegistro.stateOfBirth.length > 50) {
      setError('El estado de nacimiento no puede exceder 50 caracteres');
      return;
    }

    // Validación de contraseñas coincidentes
    if (datosRegistro.password !== datosRegistro.confirmarPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setCargando(true);

    try {
      const { confirmarPassword, ...datosParaEnviar } = datosRegistro;
      
      await registrarUsuario(datosParaEnviar);
      
      setMensaje('Usuario registrado exitosamente. Ahora puede iniciar sesión.');
      
      // Limpiar formulario y cambiar a modo login después de 2 segundos
      setTimeout(() => {
        setDatosRegistro({
          userName: '',
          password: '',
          confirmarPassword: '',
          firstName: '',
          lastName: '',
          middleName: '',
          dateOfBirth: '',
          gender: '',
          stateOfBirth: ''
        });
        setModoRegistro(false);
        setMensaje('');
      }, 2000);
      
    } catch (err) {
      setError(err.message || 'Error al registrar usuario');
    } finally {
      setCargando(false);
    }
  };

  const cambiarModo = () => {
    setModoRegistro(!modoRegistro);
    setError('');
    setMensaje('');
  };

  return (
    <div className="login-container">
      <div className={`login-box ${modoRegistro ? 'registro-activo' : ''}`}>
        <h2>{modoRegistro ? 'Registrar Nuevo Usuario' : 'Iniciar Sesión'}</h2>
        
        {!modoRegistro ? (
          <form onSubmit={manejarSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="usuario">Usuario:</label>
              <input
                type="text"
                id="usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Ingrese su usuario"
                disabled={cargando}
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contrasena">Contraseña:</label>
              <input
                type="password"
                id="contrasena"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                placeholder="Ingrese su contraseña"
                disabled={cargando}
                autoComplete="current-password"
              />
            </div>

            {error && <div className="mensaje-error">{error}</div>}
            {mensaje && <div className="mensaje-exito">{mensaje}</div>}

            <button 
              type="submit" 
              className="btn-login"
              disabled={cargando}
            >
              {cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>

            <div className="link-registro">
              <p>¿No tienes cuenta? 
                <button 
                  type="button" 
                  onClick={cambiarModo}
                  className="btn-link"
                  disabled={cargando}
                >
                  Regístrate aquí
                </button>
              </p>
            </div>
          </form>
        ) : (
          <form onSubmit={manejarRegistro} className="login-form registro-form">
            <div className="form-group">
              <label htmlFor="userName">Usuario: *</label>
              <input
                type="text"
                id="userName"
                name="userName"
                value={datosRegistro.userName}
                onChange={manejarCambioRegistro}
                placeholder="Nombre de usuario"
                disabled={cargando}
                maxLength={15}
                required
              />
              <small className="campo-info">Máximo 15 caracteres</small>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="password">Contraseña: *</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={datosRegistro.password}
                  onChange={manejarCambioRegistro}
                  placeholder="Contraseña"
                  disabled={cargando}
                  maxLength={15}
                  required
                />
                <small className="campo-info">Máximo 15 caracteres</small>
              </div>

              <div className="form-group">
                <label htmlFor="confirmarPassword">Confirmar: *</label>
                <input
                  type="password"
                  id="confirmarPassword"
                  name="confirmarPassword"
                  value={datosRegistro.confirmarPassword}
                  onChange={manejarCambioRegistro}
                  placeholder="Confirmar contraseña"
                  disabled={cargando}
                  maxLength={15}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">Nombre: *</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={datosRegistro.firstName}
                  onChange={manejarCambioRegistro}
                  placeholder="Nombre"
                  disabled={cargando}
                  maxLength={50}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="lastName">Apellido Paterno: *</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={datosRegistro.lastName}
                  onChange={manejarCambioRegistro}
                  placeholder="Apellido Paterno"
                  disabled={cargando}
                  maxLength={50}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="middleName">Apellido Materno:</label>
              <input
                type="text"
                id="middleName"
                name="middleName"
                value={datosRegistro.middleName}
                onChange={manejarCambioRegistro}
                placeholder="Apellido Materno"
                disabled={cargando}
                maxLength={50}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="dateOfBirth">Fecha de Nacimiento:</label>
                <input
                  type="date"
                  id="dateOfBirth"
                  name="dateOfBirth"
                  value={datosRegistro.dateOfBirth}
                  onChange={manejarCambioRegistro}
                  disabled={cargando}
                />
              </div>

              <div className="form-group">
                <label htmlFor="gender">Género:</label>
                <select
                  id="gender"
                  name="gender"
                  value={datosRegistro.gender}
                  onChange={manejarCambioRegistro}
                  disabled={cargando}
                >
                  <option value="">Seleccione...</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="stateOfBirth">Estado de Nacimiento:</label>
              <input
                type="text"
                id="stateOfBirth"
                name="stateOfBirth"
                value={datosRegistro.stateOfBirth}
                onChange={manejarCambioRegistro}
                placeholder="Estado de Nacimiento"
                disabled={cargando}
                maxLength={50}
              />
            </div>

            {error && <div className="mensaje-error">{error}</div>}
            {mensaje && <div className="mensaje-exito">{mensaje}</div>}

            <button 
              type="submit" 
              className="btn-login"
              disabled={cargando}
            >
              {cargando ? 'Registrando...' : 'Registrar Usuario'}
            </button>

            <div className="link-registro">
              <p>¿Ya tienes cuenta? 
                <button 
                  type="button" 
                  onClick={cambiarModo}
                  className="btn-link"
                  disabled={cargando}
                >
                  Inicia sesión aquí
                </button>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;
