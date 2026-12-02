
package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.EstadoPedido;
import jakarta.validation.constraints.NotNull;

public record EstadoPedidoRequestDTO(
    @NotNull(message = "El nuevo estado es obligatorio")
    EstadoPedido estado
) {}
