
import api from './api';

export interface HistorialEstado {
  id: number;
  pedidoId: number;
  folioPedido: string;
  usuario: string;
  estadoAnterior: string | null;
  estadoNuevo: string;
  fechaCambio: string;
}

const historyService = {
  async consultarPorPedido(pedidoId: number): Promise<HistorialEstado[]> {
    const response = await api.get<HistorialEstado[]>(
      `/pedidos/${pedidoId}/historial`,
    );

    return response.data;
  },
};

export default historyService;
