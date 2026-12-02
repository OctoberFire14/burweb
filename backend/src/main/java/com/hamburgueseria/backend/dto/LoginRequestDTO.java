package com.hamburgueseria.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequestDTO(

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no tiene un formato valido")
    String correo,

    @NotBlank(message = "La contraseña es obligatoria")
    String password

) {}