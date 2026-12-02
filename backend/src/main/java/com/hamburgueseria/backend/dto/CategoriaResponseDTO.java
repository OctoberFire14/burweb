package com.hamburgueseria.backend.dto;

public record CategoriaResponseDTO(
    Long id,
    String nombre,
    String descripcion,
    Boolean activa
) {
}