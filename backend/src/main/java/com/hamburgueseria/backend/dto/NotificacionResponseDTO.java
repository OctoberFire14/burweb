
package com.hamburgueseria.backend.dto;

import java.time.OffsetDateTime;

public record NotificacionResponseDTO(
    Long id,
    Long pedidoId,
    String folioPedido,
    String mensaje,
    Boolean leida,
    OffsetDateTime fechaCreacion
) {}