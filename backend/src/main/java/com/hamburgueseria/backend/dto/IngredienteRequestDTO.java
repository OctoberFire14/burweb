package com.hamburgueseria.backend.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record IngredienteRequestDTO(

    @NotBlank(message = "El nombre del ingrediente es obligatorio")
    @Size(max = 100, message = "El nombre no puede superar los 100 caracteres")
    String nombre,

    @Size(max = 250, message = "La descripcion no puede superar los 250 caracteres")
    String descripcion,

    @NotNull(message = "Debes indicar si el ingrediente esta activo")
    Boolean activo,

    @NotNull(message = "El precio extra es obligatorio")
    @DecimalMin(value = "0.00", message = "El precio extra no puede ser negativo")
    BigDecimal precioExtra
) {
}