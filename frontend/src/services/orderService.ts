
import api from './api';

export type EstadoPedido =
  | 'PENDIENTE'
  | 'EN_PREPARACION'
  | 'LISTO'
  | 'ENTREGADO'
  | 'CANCELADO';

export type FormaPago = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';

export interface ModificacionPedido {
  id: number;
  nombreIngrediente: string;
  tipoModificacion: 'AGREGAR' | 'QUITAR' | 'EXTRA';
  ajustePrecio: number;
}

export interface DetallePedido {
  id: number;
  productoId: number | null;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  terminoCoccion: string | null;
  indicaciones: string | null;
  modificaciones: ModificacionPedido[];
}

export interface Pedido {
  id: number;
  folio: string;
  estado: EstadoPedido;
  formaPago: FormaPago;
  total: number;
  fechaCreacion: string;
  detalles: DetallePedido[];
}

const pedidoService = {
  async listar(): Promise<Pedido[]> {
    const response = await api.get<Pedido[]>('/pedidos');
    return response.data;
  },

  async obtenerPorId(id: number): Promise<Pedido> {
    const response = await api.get<Pedido>(`/pedidos/${id}`);
    return response.data;
  },

  async actualizarEstado(
    id: number,
    estado: EstadoPedido,
  ): Promise<Pedido> {
    const response = await api.patch<Pedido>(
      `/pedidos/${id}/estado`,
      { estado },
    );

    return response.data;
  },
};

export default pedidoService;
