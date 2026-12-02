package com.hamburgueseria.backend.dto;

import java.time.OffsetDateTime;

public record HistorialEstadoResponseDTO(
    Long id,
    Long pedidoId,
    String folioPedido,
    String usuario,
    String estadoAnterior,
    String estadoNuevo,
    OffsetDateTime fechaCambio
) {}