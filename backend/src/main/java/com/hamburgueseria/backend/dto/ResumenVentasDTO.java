
package com.hamburgueseria.backend.dto;

import java.math.BigDecimal;

public record ResumenVentasDTO(
    BigDecimal totalVentas,
    Long cantidadPedidos,
    BigDecimal promedioPedido
) {}
