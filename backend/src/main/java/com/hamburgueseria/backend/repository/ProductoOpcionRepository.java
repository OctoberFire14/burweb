package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.ProductoOpcion;
import com.hamburgueseria.backend.model.enums.TipoOpcionProducto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductoOpcionRepository extends JpaRepository<ProductoOpcion, Long> {
    List<ProductoOpcion> findByProducto_IdOrderByIdAsc(Long productoId);
    boolean existsByProducto_IdAndIngrediente_IdAndTipoOpcion(Long productoId, Long ingredienteId, TipoOpcionProducto tipoOpcion);
    void deleteByProducto_Id(Long productoId);
}
