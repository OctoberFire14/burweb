package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.EstadoPedido;
import com.hamburgueseria.backend.model.enums.FormaPago;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record PedidoResponseDTO(
    Long id,
    String folio,
    EstadoPedido estado,
    FormaPago formaPago,
    BigDecimal total,
    OffsetDateTime fechaCreacion,
    Integer cantidadDetalles
) {}