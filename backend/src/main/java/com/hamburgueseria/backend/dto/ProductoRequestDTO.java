
package com.hamburgueseria.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record ProductoRequestDTO(

    @NotBlank(message = "El nombre es obligatorio")
    String nombre,

    String descripcion,

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a cero")
    BigDecimal precio,

    @NotNull(message = "Debes indicar si el producto esta disponible")
    Boolean disponible,

    @NotNull(message = "Debes seleccionar una categoria")
    @Positive(message = "El ID de la categoria debe ser positivo")
    Long categoriaId

) {
}
