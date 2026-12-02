package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.Pedido;
import com.hamburgueseria.backend.model.enums.EstadoPedido;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    Optional<Pedido> findByFolio(String folio);

    boolean existsByFolio(String folio);

    List<Pedido> findByEstadoOrderByFechaCreacionAsc(
        EstadoPedido estado
    );

    @EntityGraph(attributePaths = {
        "detalles",
        "detalles.modificaciones"
    })
    List<Pedido> findAllByOrderByFechaCreacionDesc();

    @EntityGraph(attributePaths = {
        "detalles",
        "detalles.modificaciones"
    })
    List<Pedido> findByEstadoOrderByFechaCreacionDesc(
        EstadoPedido estado
    );

    @EntityGraph(attributePaths = {
        "detalles",
        "detalles.modificaciones"
    })
    Optional<Pedido> findWithDetallesById(Long id);
}