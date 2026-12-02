
package com.hamburgueseria.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hamburgueseria.backend.model.CategoriaOpcion;
import com.hamburgueseria.backend.model.enums.TipoOpcionCategoria;

public interface CategoriaOpcionRepository
        extends JpaRepository<CategoriaOpcion, Long> {

    List<CategoriaOpcion> findByCategoria_IdOrderByIdAsc(Long categoriaId);

    List<CategoriaOpcion> findByCategoria_IdAndTipoOpcion(
        Long categoriaId,
        TipoOpcionCategoria tipoOpcion
    );

    boolean existsByCategoria_IdAndIngrediente_IdAndTipoOpcion(
        Long categoriaId,
        Long ingredienteId,
        TipoOpcionCategoria tipoOpcion
    );

    void deleteByCategoria_Id(Long categoriaId);
}
