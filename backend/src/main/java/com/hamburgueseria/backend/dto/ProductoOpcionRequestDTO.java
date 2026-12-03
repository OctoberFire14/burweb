package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.TipoOpcionProducto;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ProductoOpcionRequestDTO(
    @NotNull @Positive Long ingredienteId,
    @NotNull TipoOpcionProducto tipoOpcion
) {}
