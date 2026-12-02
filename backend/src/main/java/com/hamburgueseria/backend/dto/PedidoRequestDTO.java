package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.FormaPago;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record PedidoRequestDTO(

    @NotNull(message = "El administrador es obligatorio")
    @Positive(message = "El ID del administrador debe ser positivo")
    Long usuarioAdminId,

    @NotNull(message = "La forma de pago es obligatoria")
    FormaPago formaPago,

    @NotEmpty(message = "El pedido debe contener al menos un producto")
    List<@Valid DetallePedidoRequestDTO> detalles

) {}