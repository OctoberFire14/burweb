
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Props {
  roles?: ('ADMIN' | 'COCINERO')[];
}

export default function ProtectedRoute({ roles }: Props) {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return <p>Verificando sesión...</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(usuario.rol)) {
    return (
      <Navigate
        to={usuario.rol === 'ADMIN' ? '/admin' : '/cocina'}
        replace
      />
    );
  }

  return <Outlet />;
}
