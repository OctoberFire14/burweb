package com.hamburgueseria.backend.dto;

import com.hamburgueseria.backend.model.enums.EstadoPedido;
import com.hamburgueseria.backend.model.enums.FormaPago;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record PedidoDetalleResponseDTO(
    Long id,
    String folio,
    EstadoPedido estado,
    FormaPago formaPago,
    BigDecimal total,
    OffsetDateTime fechaCreacion,
    List<DetallePedidoResponseDTO> detalles
) {}