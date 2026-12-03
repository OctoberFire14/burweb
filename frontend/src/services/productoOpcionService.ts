import api from './api';

export type TipoOpcionProducto = 'AGREGAR' | 'EXTRA';

export interface ProductoOpcion {
  id?: number;
  ingredienteId: number;
  ingredienteNombre: string;
  tipoOpcion: TipoOpcionProducto;
  precioExtra: number;
  activo: boolean;
}

export interface ProductoOpcionRequest {
  ingredienteId: number;
  tipoOpcion: TipoOpcionProducto;
}

const productoOpcionService = {
  async listar(productoId: number): Promise<ProductoOpcion[]> {
    const response = await api.get<ProductoOpcion[]>(`/productos/${productoId}/opciones`);
    return response.data;
  },
  async actualizar(productoId: number, opciones: ProductoOpcionRequest[]): Promise<ProductoOpcion[]> {
    const response = await api.put<ProductoOpcion[]>(`/productos/${productoId}/opciones`, { opciones });
    return response.data;
  },
};

export default productoOpcionService;
