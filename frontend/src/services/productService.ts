
import api from './api';

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  disponible: boolean;
  categoriaId: number;
  categoriaNombre: string;
}

export interface ProductoRequest {
  nombre: string;
  descripcion: string;
  precio: number;
  disponible: boolean;
  categoriaId: number;
}

const productService = {
  async listar(): Promise<Producto[]> {
    const response = await api.get<Producto[]>('/productos');
    return response.data;
  },

  async listarDisponibles(): Promise<Producto[]> {
    const response = await api.get<Producto[]>('/productos/disponibles');
    return response.data;
  },

  async obtenerPorId(id: number): Promise<Producto> {
    const response = await api.get<Producto>(`/productos/${id}`);
    return response.data;
  },

  async crear(producto: ProductoRequest): Promise<Producto> {
    const response = await api.post<Producto>('/productos', producto);
    return response.data;
  },

  async actualizar(
    id: number,
    producto: ProductoRequest,
  ): Promise<Producto> {
    const response = await api.put<Producto>(
      `/productos/${id}`,
      producto,
    );
    return response.data;
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/productos/${id}`);
  },
};

export default productService;
