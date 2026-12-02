import api from './api';

export type FormaPago = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';

export type TipoModificacion = 'QUITAR' | 'AGREGAR' | 'EXTRA';

export interface ModificacionPedido {
  ingredienteId: number;
  tipoModificacion: TipoModificacion;
}

export interface DetallePedidoRequest {
  productoId: number;
  cantidad: number;
  terminoCoccion?: string;
  indicaciones?: string;
  modificaciones: ModificacionPedido[];
}

export interface PedidoRequest {
  usuarioAdminId: number;
  formaPago: FormaPago;
  detalles: DetallePedidoRequest[];
}

export interface ProductoPedido {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  disponible: boolean;
  categoriaId: number;
  categoriaNombre: string;
}

export interface IngredientePedido {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  precioExtra: number;
}

export interface ProductoIngredientesResponse {
  productoId: number;
  productoNombre: string;
  ingredientes: IngredientePedido[];
}

const pedidoService = {
  async registrar(request: PedidoRequest) {
    const response = await api.post('/pedidos', request);
    return response.data;
  },

  async obtenerProductosDisponibles() {
    const response = await api.get<ProductoPedido[]>('/productos/disponibles');
    return response.data;
  },

  async obtenerIngredientesActivos() {
    const response = await api.get<IngredientePedido[]>('/ingredientes/activos');
    return response.data;
  },

  async obtenerIngredientesProducto(productoId: number) {
    const response = await api.get<ProductoIngredientesResponse>(
      `/productos/${productoId}/ingredientes`
    );
    return response.data;
  },
};

export default pedidoService;