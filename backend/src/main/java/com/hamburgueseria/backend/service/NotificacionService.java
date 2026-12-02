
package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.NotificacionResponseDTO;
import com.hamburgueseria.backend.exception.ResourceNotFoundException;
import com.hamburgueseria.backend.model.Notificacion;
import com.hamburgueseria.backend.model.Usuario;
import com.hamburgueseria.backend.repository.NotificacionRepository;
import com.hamburgueseria.backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificacionService {

    private final NotificacionRepository notificacionRepository;
    private final UsuarioRepository usuarioRepository;

    // Consultar todas las notificaciones del administrador
    @Transactional(readOnly = true)
    public List<NotificacionResponseDTO> listar() {

        Usuario usuario = obtenerUsuarioAutenticado();

        return notificacionRepository
            .findByUsuarioDestino_IdOrderByFechaCreacionDesc(usuario.getId())
            .stream()
            .map(this::convertirAResponseDTO)
            .toList();
    }

    // Consultar únicamente las notificaciones no leídas
    @Transactional(readOnly = true)
    public List<NotificacionResponseDTO> listarNoLeidas() {

        Usuario usuario = obtenerUsuarioAutenticado();

        return notificacionRepository
            .findByUsuarioDestino_IdAndLeidaFalseOrderByFechaCreacionDesc(
                usuario.getId()
            )
            .stream()
            .map(this::convertirAResponseDTO)
            .toList();
    }

    // Consultar cantidad de notificaciones no leídas
    @Transactional(readOnly = true)
    public long contarNoLeidas() {

        Usuario usuario = obtenerUsuarioAutenticado();

        return notificacionRepository
            .countByUsuarioDestino_IdAndLeidaFalse(usuario.getId());
    }

    // Marcar una notificación como leída
    @Transactional
    public NotificacionResponseDTO marcarComoLeida(Long id) {

        Usuario usuario = obtenerUsuarioAutenticado();

        Notificacion notificacion = notificacionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró la notificación con ID: " + id
            ));

        // Comprobar que pertenece al usuario autenticado
        if (!notificacion.getUsuarioDestino().getId()
                .equals(usuario.getId())) {

            throw new ResourceNotFoundException(
                "No se encontró la notificación con ID: " + id
            );
        }

        notificacion.setLeida(true);

        Notificacion actualizada =
            notificacionRepository.save(notificacion);

        return convertirAResponseDTO(actualizada);
    }

    // Obtener usuario autenticado
    private Usuario obtenerUsuarioAutenticado() {

        Authentication autenticacion =
            SecurityContextHolder.getContext().getAuthentication();

        if (autenticacion == null
                || !autenticacion.isAuthenticated()
                || autenticacion.getName() == null
                || autenticacion.getName().equals("anonymousUser")) {

            throw new IllegalArgumentException(
                "No hay un usuario autenticado"
            );
        }

        Usuario usuario = usuarioRepository
            .findByCorreo(autenticacion.getName())
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el usuario autenticado"
            ));

        if (!Boolean.TRUE.equals(usuario.getActivo())) {
            throw new IllegalArgumentException(
                "El usuario se encuentra desactivado"
            );
        }

        return usuario;
    }

    // Convertir entidad a DTO
    private NotificacionResponseDTO convertirAResponseDTO(
            Notificacion notificacion) {

        return new NotificacionResponseDTO(
            notificacion.getId(),
            notificacion.getPedido().getId(),
            notificacion.getPedido().getFolio(),
            notificacion.getMensaje(),
            notificacion.getLeida(),
            notificacion.getFechaCreacion()
        );
    }
}
