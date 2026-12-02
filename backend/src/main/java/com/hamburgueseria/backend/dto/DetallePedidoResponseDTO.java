package com.hamburgueseria.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record DetallePedidoResponseDTO(
    Long id,
    Long productoId,
    String nombreProducto,
    Integer cantidad,
    BigDecimal precioUnitario,
    BigDecimal subtotal,
    String terminoCoccion,
    String indicaciones,
    List<ModificacionResponseDTO> modificaciones
) {}