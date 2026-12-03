package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.TipoOpcionProducto;
import java.math.BigDecimal;

public record ProductoOpcionResponseDTO(
    Long id,
    Long ingredienteId,
    String ingredienteNombre,
    TipoOpcionProducto tipoOpcion,
    BigDecimal precioExtra,
    boolean activo
) {}
