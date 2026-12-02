
package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.Pedido;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;

public interface EstadisticaRepository
        extends JpaRepository<Pedido, Long> {

    // Resumen general de ventas
    
    @Query("""
        SELECT
            SUM(p.total),
            COUNT(p),
            AVG(p.total)
        FROM Pedido p
        WHERE p.estado = com.hamburgueseria.backend.model.enums.EstadoPedido.ENTREGADO
        """)
    List<Object[]> obtenerResumenGeneral();


    @Query("""
        SELECT
            SUM(p.total),
            COUNT(p),
            AVG(p.total)
        FROM Pedido p
        WHERE p.estado = com.hamburgueseria.backend.model.enums.EstadoPedido.ENTREGADO
        AND p.fechaEntrega >= :inicio
        AND p.fechaEntrega < :fin
        """)
    List<Object[]> obtenerResumenPeriodo(
        @Param("inicio") OffsetDateTime inicio,
        @Param("fin") OffsetDateTime fin
    );


    // Ventas agrupadas por día
    @Query(value = """
        SELECT
            CAST(fecha_entrega AT TIME ZONE 'America/Mexico_City' AS DATE) AS fecha,
            SUM(total) AS total_ventas,
            COUNT(*) AS cantidad_pedidos
        FROM pedidos
        WHERE estado = 'ENTREGADO'
        AND fecha_entrega >= :inicio
        AND fecha_entrega < :fin
        GROUP BY CAST(fecha_entrega AT TIME ZONE 'America/Mexico_City' AS DATE)
        ORDER BY fecha ASC
        """, nativeQuery = true)
    List<Object[]> obtenerVentasPorDia(
        @Param("inicio") OffsetDateTime inicio,
        @Param("fin") OffsetDateTime fin
    );
}
