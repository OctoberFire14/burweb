package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.RolUsuario;

import java.time.OffsetDateTime;

public record UsuarioResponseDTO(
    Long id,
    String nombre,
    String correo,
    RolUsuario rol,
    Boolean activo,
    OffsetDateTime fechaCreacion
) {}