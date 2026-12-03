package com.hamburgueseria.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record ProductoOpcionesActualizarDTO(
    @NotNull List<@Valid ProductoOpcionRequestDTO> opciones
) {}
