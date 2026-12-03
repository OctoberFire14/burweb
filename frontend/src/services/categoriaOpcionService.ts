import api from './api';

export type TipoOpcionCategoria = 'AGREGAR' | 'EXTRA';

export interface CategoriaOpcion {
  id?: number;
  ingredienteId: number;
  ingredienteNombre: string;
  tipoOpcion: TipoOpcionCategoria;
  precioExtra: number;
  activo: boolean;
}

export interface CategoriaOpcionesResponse {
  categoriaId: number;
  categoriaNombre: string;
  opciones: CategoriaOpcion[];
}

export interface CategoriaOpcionRequest {
  ingredienteId: number;
  tipoOpcion: TipoOpcionCategoria;
}

const categoriaOpcionService = {
  async listar(categoriaId: number): Promise<CategoriaOpcionesResponse> {
    const response = await api.get(
      `/categorias/${categoriaId}/opciones`,
    );

    return response.data;
  },

  async actualizar(
    categoriaId: number,
    opciones: CategoriaOpcionRequest[],
  ): Promise<CategoriaOpcionesResponse> {
    const response = await api.put(
      `/categorias/${categoriaId}/opciones`,
      { opciones },
    );

    return response.data;
  },
};

export default categoriaOpcionService;