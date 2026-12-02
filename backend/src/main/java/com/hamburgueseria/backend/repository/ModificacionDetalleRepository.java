package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.ModificacionDetalle;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ModificacionDetalleRepository
        extends JpaRepository<ModificacionDetalle, Long> {

    List<ModificacionDetalle> findByDetallePedidoId(Long detallePedidoId);

}