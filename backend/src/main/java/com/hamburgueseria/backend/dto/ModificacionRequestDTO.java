package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.TipoModificacion;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ModificacionRequestDTO(

    @NotNull(message = "El ingrediente es obligatorio")
    @Positive(message = "El ID del ingrediente debe ser positivo")
    Long ingredienteId,

    @NotNull(message = "El tipo de modificación es obligatorio")
    TipoModificacion tipoModificacion

) {}