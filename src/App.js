import { useState } from 'react';
import './App.css';
import Login from './components/Login';
import Menu from './components/Menu';
import VentaProductos from './components/VentaProductos';
import GestionProductos from './components/GestionProductos';
import ActualizarPerfil from './components/ActualizarPerfil';
import { estaAutenticado } from './services/authService';

function App() {
  const [autenticado, setAutenticado] = useState(estaAutenticado());
  const [seccionActiva, setSeccionActiva] = useState('ventas');

  const manejarLoginExitoso = () => {
    setAutenticado(true);
    setSeccionActiva('ventas');
  };

  const manejarLogout = () => {
    setAutenticado(false);
    setSeccionActiva('ventas');
  };

  const cambiarSeccion = (seccion) => {
    setSeccionActiva(seccion);
  };

  const renderizarSeccion = () => {
    switch (seccionActiva) {
      case 'ventas':
        return <VentaProductos onLogout={manejarLogout} />;
      case 'productos':
        return <GestionProductos />;
      case 'perfil':
        return <ActualizarPerfil onLogout={manejarLogout} />;
      default:
        return <VentaProductos onLogout={manejarLogout} />;
    }
  };

  return (
    <div className="App">
      {autenticado ? (
        <div className="app-layout">
          <Menu 
            seccionActiva={seccionActiva} 
            cambiarSeccion={cambiarSeccion}
            onLogout={manejarLogout}
          />
          <div className="app-content">
            {renderizarSeccion()}
          </div>
        </div>
      ) : (
        <Login onLoginExitoso={manejarLoginExitoso} />
      )}
    </div>
  );
}

export default App;
