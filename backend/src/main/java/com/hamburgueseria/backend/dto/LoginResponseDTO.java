package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.RolUsuario;

public record LoginResponseDTO(
    Long id,
    String nombre,
    String correo,
    RolUsuario rol
) {}