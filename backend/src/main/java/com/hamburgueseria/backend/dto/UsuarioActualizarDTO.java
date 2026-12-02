package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.RolUsuario;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UsuarioActualizarDTO(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre no puede superar los 100 caracteres")
    String nombre,

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no tiene un formato valido")
    @Size(max = 150, message = "El correo no puede superar los 150 caracteres")
    String correo,

    @NotNull(message = "El rol es obligatorio")
    RolUsuario rol,

    @NotNull(message = "Debes indicar si el usuario esta activo")
    Boolean activo

) {}