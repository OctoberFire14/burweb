
package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.ResumenVentasDTO;
import com.hamburgueseria.backend.dto.VentasPorDiaDTO;
import com.hamburgueseria.backend.repository.EstadisticaRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EstadisticaService {

    private final EstadisticaRepository estadisticaRepository;

    private static final ZoneId ZONA =
        ZoneId.of("America/Mexico_City");

    // Resumen general
    @Transactional(readOnly = true)
    public ResumenVentasDTO obtenerResumenGeneral() {

        List<Object[]> resultado =
            estadisticaRepository.obtenerResumenGeneral();

        return convertirResumen(resultado);
    }

    // Resumen de ventas por periodo
    @Transactional(readOnly = true)
    public ResumenVentasDTO obtenerResumenPeriodo(
            LocalDate fechaInicio,
            LocalDate fechaFin) {

        validarFechas(fechaInicio, fechaFin);

        OffsetDateTime inicio = fechaInicio
            .atStartOfDay(ZONA)
            .toOffsetDateTime();

        OffsetDateTime fin = fechaFin
            .plusDays(1)
            .atStartOfDay(ZONA)
            .toOffsetDateTime();

        List<Object[]> resultado =
            estadisticaRepository.obtenerResumenPeriodo(inicio, fin);

        return convertirResumen(resultado);
    }

    // Ventas agrupadas por día
    
    @Transactional(readOnly = true)
    public List<VentasPorDiaDTO> obtenerVentasPorDia(
            LocalDate fechaInicio,
            LocalDate fechaFin) {

        validarFechas(fechaInicio, fechaFin);

        OffsetDateTime inicio = fechaInicio
            .atStartOfDay(ZONA)
            .toOffsetDateTime();

        OffsetDateTime fin = fechaFin
            .plusDays(1)
            .atStartOfDay(ZONA)
            .toOffsetDateTime();

        return estadisticaRepository
            .obtenerVentasPorDia(inicio, fin)
            .stream()
            .map(fila -> new VentasPorDiaDTO(
                convertirFecha(fila[0]),
                convertirDecimal(fila[1]),
                ((Number) fila[2]).longValue()
            ))
            .toList();
    }


    // Convertir resultado de consulta a DTO
    
    private ResumenVentasDTO convertirResumen(
            List<Object[]> resultados) {

        // Si no hay filas, devolvemos valores en cero
        if (resultados.isEmpty()) {
            return new ResumenVentasDTO(
                BigDecimal.ZERO,
                0L,
                BigDecimal.ZERO
            );
        }

        Object[] resultado = resultados.get(0);

        BigDecimal total = convertirDecimal(resultado[0]);

        Long cantidad = ((Number) resultado[1]).longValue();

        BigDecimal promedio = convertirDecimal(resultado[2]);

        return new ResumenVentasDTO(
            total,
            cantidad,
            promedio
        );
    }

    private BigDecimal convertirDecimal(Object valor) {

        if (valor == null) {
            return BigDecimal.ZERO;
        }

        if (valor instanceof BigDecimal decimal) {
            return decimal;
        }

        return new BigDecimal(valor.toString());
    }

    private LocalDate convertirFecha(Object valor) {

        if (valor instanceof LocalDate fecha) {
            return fecha;
        }

        if (valor instanceof java.sql.Date fecha) {
            return fecha.toLocalDate();
        }

        throw new IllegalArgumentException(
            "Tipo de fecha no compatible: " + valor.getClass().getName()
        );
    }


    // Validar periodo
    private void validarFechas(
            LocalDate fechaInicio,
            LocalDate fechaFin) {

        if (fechaInicio == null || fechaFin == null) {
            throw new IllegalArgumentException(
                "Las fechas de inicio y fin son obligatorias"
            );
        }

        if (fechaInicio.isAfter(fechaFin)) {
            throw new IllegalArgumentException(
                "La fecha de inicio no puede ser posterior a la fecha fin"
            );
        }
    }
}
