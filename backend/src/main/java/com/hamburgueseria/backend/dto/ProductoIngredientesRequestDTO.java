package com.hamburgueseria.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record ProductoIngredientesRequestDTO(

    @NotNull(message = "Debes proporcionar la lista de ingredientes")
    List<@NotNull @Positive Long> ingredienteIds

) {
}