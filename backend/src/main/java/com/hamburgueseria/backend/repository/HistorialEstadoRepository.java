package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.HistorialEstado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistorialEstadoRepository
        extends JpaRepository<HistorialEstado, Long> {

    List<HistorialEstado> findByPedido_IdOrderByFechaCambioAsc(
        Long pedidoId
    );
}
