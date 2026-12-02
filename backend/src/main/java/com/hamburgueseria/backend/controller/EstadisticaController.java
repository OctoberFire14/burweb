
package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.ResumenVentasDTO;
import com.hamburgueseria.backend.dto.VentasPorDiaDTO;
import com.hamburgueseria.backend.service.EstadisticaService;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/estadisticas")
@RequiredArgsConstructor
public class EstadisticaController {

    private final EstadisticaService estadisticaService;

    // Resumen general de ventas
    @GetMapping("/ventas")
    public ResponseEntity<ResumenVentasDTO> obtenerResumenGeneral() {

        return ResponseEntity.ok(
            estadisticaService.obtenerResumenGeneral()
        );
    }

    // Resumen de ventas por periodo
    @GetMapping("/ventas/periodo")
    public ResponseEntity<ResumenVentasDTO> obtenerResumenPeriodo(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fechaInicio,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fechaFin) {

        return ResponseEntity.ok(
            estadisticaService.obtenerResumenPeriodo(
                fechaInicio,
                fechaFin
            )
        );
    }

    // Ventas agrupadas por día
    @GetMapping("/ventas/por-dia")
    public ResponseEntity<List<VentasPorDiaDTO>> obtenerVentasPorDia(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fechaInicio,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fechaFin) {

        return ResponseEntity.ok(
            estadisticaService.obtenerVentasPorDia(
                fechaInicio,
                fechaFin
            )
        );
    }
}
