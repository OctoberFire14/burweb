
import api from './api';

export interface ResumenVentas {
  totalVentas: number;
  cantidadPedidos: number;
  promedioPedido: number;
}

export interface VentaPorDia {
  fecha: string;
  totalVentas: number;
  cantidadPedidos: number;
}

const estadisticaService = {
  async obtenerResumenGeneral(): Promise<ResumenVentas> {
    const response = await api.get<ResumenVentas>(
      '/estadisticas/ventas'
    );
    return response.data;
  },

  async obtenerResumenPeriodo(
    fechaInicio: string,
    fechaFin: string
  ): Promise<ResumenVentas> {
    const response = await api.get<ResumenVentas>(
      '/estadisticas/ventas/periodo',
      {
        params: { fechaInicio, fechaFin },
      }
    );
    return response.data;
  },

  async obtenerVentasPorDia(
    fechaInicio: string,
    fechaFin: string
  ): Promise<VentaPorDia[]> {
    const response = await api.get<VentaPorDia[]>(
      '/estadisticas/ventas/por-dia',
      {
        params: { fechaInicio, fechaFin },
      }
    );
    return response.data;
  },
};

export default estadisticaService;
