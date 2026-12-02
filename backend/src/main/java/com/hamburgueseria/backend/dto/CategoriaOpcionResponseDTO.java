
package com.hamburgueseria.backend.dto;

import java.math.BigDecimal;

import com.hamburgueseria.backend.model.enums.TipoOpcionCategoria;

public record CategoriaOpcionResponseDTO(
    Long id,
    Long ingredienteId,
    String ingredienteNombre,
    TipoOpcionCategoria tipoOpcion,
    BigDecimal precioExtra,
    boolean activo
) {}
