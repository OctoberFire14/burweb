
package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.Notificacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificacionRepository
        extends JpaRepository<Notificacion, Long> {

    List<Notificacion>
    findByUsuarioDestino_IdOrderByFechaCreacionDesc(Long usuarioId);

    List<Notificacion>
    findByUsuarioDestino_IdAndLeidaFalseOrderByFechaCreacionDesc(
        Long usuarioId
    );

    long countByUsuarioDestino_IdAndLeidaFalse(Long usuarioId);
}
