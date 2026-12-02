
package com.hamburgueseria.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record VentasPorDiaDTO(
    LocalDate fecha,
    BigDecimal totalVentas,
    Long cantidadPedidos
) {}
