
import api from './api';

export type TipoOpcionCategoria = 'AGREGAR' | 'EXTRA';

export interface CategoriaOpcion {
  id?: number;
  ingredienteId: number;
  ingredienteNombre: string;
  tipoOpcion: TipoOpcionCategoria;
  precioExtra: number | null;
  activo: boolean;
}

export interface CategoriaOpcionRequest {
  ingredienteId: number;
  tipoOpcion: TipoOpcionCategoria;
}

const categoriaOpcionService = {
  async listar(categoriaId: number): Promise<CategoriaOpcion[]> {
    const response = await api.get<CategoriaOpcion[]>(
      `/categorias/${categoriaId}/opciones`,
    );
    return response.data;
  },

  async actualizar(
    categoriaId: number,
    opciones: CategoriaOpcionRequest[],
  ): Promise<CategoriaOpcion[]> {
    const response = await api.put<CategoriaOpcion[]>(
      `/categorias/${categoriaId}/opciones`,
      { opciones },
    );
    return response.data;
  },
};

export default categoriaOpcionService;
