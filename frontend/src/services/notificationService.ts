
import api from './api';

export interface Notificacion {
  id: number;
  pedidoId: number;
  folioPedido: string;
  mensaje: string;
  leida: boolean;
  fechaCreacion: string;
}

const notificationService = {
  async listar(): Promise<Notificacion[]> {
    const response = await api.get<Notificacion[]>('/notificaciones');
    return response.data;
  },

  async listarNoLeidas(): Promise<Notificacion[]> {
    const response = await api.get<Notificacion[]>(
      '/notificaciones/no-leidas',
    );
    return response.data;
  },

  async contarNoLeidas(): Promise<number> {
    const response = await api.get<number>(
      '/notificaciones/no-leidas/conteo',
    );
    return response.data;
  },

  async marcarLeida(id: number): Promise<void> {
    await api.patch(`/notificaciones/${id}/leer`);
  },
};

export default notificationService;
