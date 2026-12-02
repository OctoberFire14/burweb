package com.hamburgueseria.backend.dto;

import java.math.BigDecimal;

public record IngredienteResponseDTO(
    Long id,
    String nombre,
    String descripcion,
    Boolean activo,
    BigDecimal precioExtra
) {
}