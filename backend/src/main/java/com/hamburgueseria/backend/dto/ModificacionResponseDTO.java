package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.TipoModificacion;
import java.math.BigDecimal;

public record ModificacionResponseDTO(
    Long id,
    String nombreIngrediente,
    TipoModificacion tipoModificacion,
    BigDecimal ajustePrecio
) {}