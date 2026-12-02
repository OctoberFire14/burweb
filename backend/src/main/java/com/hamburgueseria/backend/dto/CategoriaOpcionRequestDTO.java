package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.TipoOpcionCategoria;

public record CategoriaOpcionRequestDTO(
    Long ingredienteId,
    TipoOpcionCategoria tipoOpcion
) {}