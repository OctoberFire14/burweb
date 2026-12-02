
package com.hamburgueseria.backend.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record CategoriaOpcionesActualizarDTO(
    @NotNull
    List<@Valid CategoriaOpcionRequestDTO> opciones
) {}
