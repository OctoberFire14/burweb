
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import authService, {
  type UsuarioAutenticado,
  type LoginRequest,
} from '../services/authService';

interface AuthContextType {
  usuario: UsuarioAutenticado | null;
  cargando: boolean;
  login: (datos: LoginRequest) => Promise<UsuarioAutenticado>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    authService.obtenerUsuario()
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  const login = async (datos: LoginRequest) => {
    const usuarioAutenticado = await authService.login(datos);
    setUsuario(usuarioAutenticado);
    return usuarioAutenticado;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUsuario(null);
    }
  };

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }

  return context;
}
