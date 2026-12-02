package com.hamburgueseria.backend.dto;

import java.util.List;

public record ProductoIngredientesResponseDTO(

    Long productoId,
    String productoNombre,
    List<IngredienteResponseDTO> ingredientes

) {
}