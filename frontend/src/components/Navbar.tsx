
import { LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { usuario, logout } = useAuth();

  const cerrarSesion = async () => {
    try {
      await logout();
    } finally {
      window.location.href = '/login';
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-title">
        <span>Panel de control</span>
      </div>

        <div className="navbar-user">
        <button className="navbar-icon" title="Notificaciones"> 
          <NotificationBell />
        </button>
      
        <div className="navbar-profile">
          <div className="profile-avatar">
            <UserRound size={20} />
          </div>

          <div className="profile-info">
            <strong>{usuario?.nombre}</strong>
            <span>{usuario?.rol}</span>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={cerrarSesion}
          title="Cerrar sesión"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}
