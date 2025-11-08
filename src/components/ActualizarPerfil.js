import React, { useState, useEffect } from 'react';
import { actualizarUsuario, cambiarContrasena } from '../services/usuariosService';
import { cerrarSesion } from '../services/authService';
import './ActualizarPerfil.css';

function ActualizarPerfil({ onLogout }) {
  const [seccionActiva, setSeccionActiva] = useState('datos');
  
  // Estado para datos personales
  const [datosPersonales, setDatosPersonales] = useState({
    id: null,
    userName: '',
    firstName: '',
    lastName: '',
    middleName: '',
    dateOfBirth: '',
    gender: '',
    stateOfBirth: ''
  });

  // Estado para cambio de contraseña
  const [datosContrasena, setDatosContrasena] = useState({
    contrasenaActual: '',
    contrasenaNueva: '',
    confirmarContrasena: ''
  });

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Cargar datos del usuario desde localStorage al montar el componente
  useEffect(() => {
    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const usuario = JSON.parse(userData);
        setDatosPersonales({
          id: usuario.id || null,
          userName: usuario.userName || '',
          firstName: usuario.firstName || '',
          lastName: usuario.lastName || '',
          middleName: usuario.middleName || '',
          dateOfBirth: usuario.dateOfBirth || '',
          gender: usuario.gender || '',
          stateOfBirth: usuario.stateOfBirth || ''
        });
      } catch (err) {
        console.error('Error al cargar datos del usuario:', err);
      }
    }
  }, []);

  const manejarCambioDatos = (e) => {
    setDatosPersonales({
      ...datosPersonales,
      [e.target.name]: e.target.value
    });
  };

  const manejarCambioContrasena = (e) => {
    setDatosContrasena({
      ...datosContrasena,
      [e.target.name]: e.target.value
    });
  };

  const actualizarDatosPersonales = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    // Validaciones básicas
    if (!datosPersonales.firstName.trim()) {
      setError('El nombre es requerido');
      return;
    }
    if (!datosPersonales.lastName.trim()) {
      setError('El apellido es requerido');
      return;
    }
    if (!datosPersonales.id) {
      setError('No se pudo obtener el ID del usuario');
      return;
    }

    setCargando(true);
    
    try {
      // Preparar datos para enviar (sin userName)
      const datosActualizar = {
        id: datosPersonales.id,
        firstName: datosPersonales.firstName,
        lastName: datosPersonales.lastName,
        middleName: datosPersonales.middleName,
        dateOfBirth: datosPersonales.dateOfBirth,
        gender: datosPersonales.gender,
        stateOfBirth: datosPersonales.stateOfBirth
      };
      
      await actualizarUsuario(datosActualizar);
      
      // Actualizar localStorage con los nuevos datos
      const userData = JSON.parse(localStorage.getItem('userData'));
      const datosActualizados = { ...userData, ...datosActualizar };
      localStorage.setItem('userData', JSON.stringify(datosActualizados));
      
      setMensaje('Datos actualizados correctamente');
    } catch (err) {
      setError(err.message || 'Error al actualizar datos');
    } finally {
      setCargando(false);
    }
  };

  const actualizarContrasena = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    // Validaciones
    if (!datosContrasena.contrasenaActual || !datosContrasena.contrasenaNueva || !datosContrasena.confirmarContrasena) {
      setError('Todos los campos son requeridos');
      return;
    }

    if (datosContrasena.contrasenaNueva !== datosContrasena.confirmarContrasena) {
      setError('Las contraseñas nuevas no coinciden');
      return;
    }

    if (datosContrasena.contrasenaNueva.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (!datosPersonales.id) {
      setError('No se pudo obtener el ID del usuario');
      return;
    }

    setCargando(true);
    
    try {
      const datosPassword = {
        currentPassword: datosContrasena.contrasenaActual,
        newPassword: datosContrasena.contrasenaNueva
      };
      
      await cambiarContrasena(datosPersonales.id, datosPassword);
      
      setMensaje('Contraseña actualizada correctamente. Cerrando sesión...');
      
      // Esperar 2 segundos para que el usuario vea el mensaje
      setTimeout(() => {
        cerrarSesion();
        if (onLogout) {
          onLogout();
        }
      }, 2000);
      
    } catch (err) {
      setError(err.message || 'Error al cambiar contraseña');
      setCargando(false);
    }
  };

  return (
    <div className="perfil-container">
      <h2>Mi Perfil</h2>

      <div className="perfil-tabs">
        <button
          className={`tab-btn ${seccionActiva === 'datos' ? 'activo' : ''}`}
          onClick={() => {
            setSeccionActiva('datos');
            setError('');
            setMensaje('');
          }}
        >
          👤 Datos Personales
        </button>
        <button
          className={`tab-btn ${seccionActiva === 'contrasena' ? 'activo' : ''}`}
          onClick={() => {
            setSeccionActiva('contrasena');
            setError('');
            setMensaje('');
          }}
        >
          🔒 Cambiar Contraseña
        </button>
      </div>

      <div className="perfil-content">
        {error && <div className="mensaje-error">{error}</div>}
        {mensaje && <div className="mensaje-exito">{mensaje}</div>}

        {seccionActiva === 'datos' && (
          <form onSubmit={actualizarDatosPersonales} className="perfil-form">
            <div className="form-group">
              <label htmlFor="userName">Usuario:</label>
              <input
                type="text"
                id="userName"
                name="userName"
                value={datosPersonales.userName}
                disabled={true}
                className="input-readonly"
                readOnly
              />
              <small className="campo-info">El usuario no se puede modificar</small>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">Nombre: *</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={datosPersonales.firstName}
                  onChange={manejarCambioDatos}
                  placeholder="Ingrese su nombre"
                  disabled={cargando}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="lastName">Apellido Paterno: *</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={datosPersonales.lastName}
                  onChange={manejarCambioDatos}
                  placeholder="Apellido Paterno"
                  disabled={cargando}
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
                value={datosPersonales.middleName}
                onChange={manejarCambioDatos}
                placeholder="Apellido Materno"
                disabled={cargando}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="dateOfBirth">Fecha de Nacimiento:</label>
                <input
                  type="date"
                  id="dateOfBirth"
                  name="dateOfBirth"
                  value={datosPersonales.dateOfBirth}
                  onChange={manejarCambioDatos}
                  disabled={cargando}
                />
              </div>

              <div className="form-group">
                <label htmlFor="gender">Género:</label>
                <select
                  id="gender"
                  name="gender"
                  value={datosPersonales.gender}
                  onChange={manejarCambioDatos}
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
                value={datosPersonales.stateOfBirth}
                onChange={manejarCambioDatos}
                placeholder="Estado de Nacimiento"
                disabled={cargando}
              />
            </div>

            <button
              type="submit"
              className="btn-guardar-perfil"
              disabled={cargando}
            >
              {cargando ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </form>
        )}

        {seccionActiva === 'contrasena' && (
          <form onSubmit={actualizarContrasena} className="perfil-form">
            <div className="form-group">
              <label htmlFor="contrasenaActual">Contraseña Actual: *</label>
              <input
                type="password"
                id="contrasenaActual"
                name="contrasenaActual"
                value={datosContrasena.contrasenaActual}
                onChange={manejarCambioContrasena}
                placeholder="Ingrese su contraseña actual"
                disabled={cargando}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contrasenaNueva">Nueva Contraseña: *</label>
              <input
                type="password"
                id="contrasenaNueva"
                name="contrasenaNueva"
                value={datosContrasena.contrasenaNueva}
                onChange={manejarCambioContrasena}
                placeholder="Mínimo 6 caracteres"
                disabled={cargando}
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmarContrasena">Confirmar Nueva Contraseña: *</label>
              <input
                type="password"
                id="confirmarContrasena"
                name="confirmarContrasena"
                value={datosContrasena.confirmarContrasena}
                onChange={manejarCambioContrasena}
                placeholder="Repita la nueva contraseña"
                disabled={cargando}
              />
            </div>

            <button type="submit" className="btn-guardar" disabled={cargando}>
              {cargando ? 'Actualizando...' : '🔒 Cambiar Contraseña'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ActualizarPerfil;
