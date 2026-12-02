
import api from './api';

export interface Ingrediente {
  id: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
  precioExtra: number;
}

export interface IngredienteRequest {
  nombre: string;
  descripcion: string;
  activo: boolean;
  precioExtra: number;
}

const ingredientService = {
  async listar(): Promise<Ingrediente[]> {
    const response = await api.get<Ingrediente[]>('/ingredientes');
    return response.data;
  },

  async listarActivos(): Promise<Ingrediente[]> {
    const response = await api.get<Ingrediente[]>('/ingredientes/activos');
    return response.data;
  },

  async obtenerPorId(id: number): Promise<Ingrediente> {
    const response = await api.get<Ingrediente>(`/ingredientes/${id}`);
    return response.data;
  },

  async crear(datos: IngredienteRequest): Promise<Ingrediente> {
    const response = await api.post<Ingrediente>('/ingredientes', datos);
    return response.data;
  },

  async actualizar(
    id: number,
    datos: IngredienteRequest,
  ): Promise<Ingrediente> {
    const response = await api.put<Ingrediente>(
      `/ingredientes/${id}`,
      datos,
    );
    return response.data;
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`/ingredientes/${id}`);
  },
};

export default ingredientService;
