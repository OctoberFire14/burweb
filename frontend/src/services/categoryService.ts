
import api from './api';

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  activa: boolean;
}

export interface CategoriaRequest {
  nombre: string;
  descripcion: string;
  activa: boolean;
}

const categoryService = {
  async listar(): Promise<Categoria[]> {
    const response = await api.get<Categoria[]>('/categorias');
    return response.data;
  },

  async obtenerPorId(id: number): Promise<Categoria> {
    const response = await api.get<Categoria>(`/categorias/${id}`);
    return response.data;
  },

  async crear(categoria: CategoriaRequest): Promise<Categoria> {
    const response = await api.post<Categoria>('/categorias', categoria);
    return response.data;
  },

  async actualizar(
    id: number,
    categoria: CategoriaRequest,
  ): Promise<Categoria> {
    const response = await api.put<Categoria>(
      `/categorias/${id}`,
      categoria,
    );
    return response.data;
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/categorias/${id}`);
  },
};

export default categoryService;
