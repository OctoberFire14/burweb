
import api from './api';

export interface UsuarioAutenticado {
  id: number;
  nombre: string;
  correo: string;
  rol: 'ADMIN' | 'COCINERO';
}

export interface LoginRequest {
  correo: string;
  password: string;
}

const authService = {
  async login(datos: LoginRequest): Promise<UsuarioAutenticado> {
    const response = await api.post<UsuarioAutenticado>(
      '/auth/login',
      datos
    );

    return response.data;
  },

  async obtenerUsuario(): Promise<UsuarioAutenticado> {
    const response = await api.get<UsuarioAutenticado>('/auth/me');

    return response.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
};

export default authService;
