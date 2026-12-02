package com.hamburgueseria.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CategoriaRequestDTO(

    @NotBlank(message = "El nombre de la categoria es obligatorio")
    @Size(max = 80, message = "El nombre no puede superar los 80 caracteres")
    String nombre,

    @Size(max = 250, message = "La descripcion no puede superar los 250 caracteres")
    String descripcion,

    @NotNull(message = "Debes indicar si la categoria esta activa")
    Boolean activa

) {
}