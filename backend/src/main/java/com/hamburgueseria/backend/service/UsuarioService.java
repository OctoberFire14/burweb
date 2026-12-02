
package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.UsuarioRequestDTO;
import com.hamburgueseria.backend.dto.UsuarioResponseDTO;
import com.hamburgueseria.backend.dto.CocineroRequestDTO;
import com.hamburgueseria.backend.dto.UsuarioActualizarDTO;

import com.hamburgueseria.backend.exception.ResourceAlreadyExistsException;
import com.hamburgueseria.backend.exception.ResourceNotFoundException;

import com.hamburgueseria.backend.model.Usuario;
import com.hamburgueseria.backend.model.enums.RolUsuario;
import com.hamburgueseria.backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    // Registrar un usuario
    @Transactional
    public UsuarioResponseDTO registrar(UsuarioRequestDTO datos) {

        String correo = normalizarCorreo(datos.correo());

        if (usuarioRepository.existsByCorreo(correo)) {
            throw new ResourceAlreadyExistsException(
                "Ya existe un usuario registrado con ese correo"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setNombre(datos.nombre().trim());
        usuario.setCorreo(correo);

        // Ciframos la contraseña antes de guardarla
        usuario.setPasswordHash(
            passwordEncoder.encode(datos.password())
        );

        usuario.setRol(datos.rol());
        usuario.setActivo(true);

        Usuario guardado = usuarioRepository.save(usuario);

        return convertirAResponseDTO(guardado);
    }

    // Consultar todos los usuarios
    @Transactional(readOnly = true)
    public List<UsuarioResponseDTO> listar() {

        return usuarioRepository.findAll()
            .stream()
            .map(this::convertirAResponseDTO)
            .toList();
    }

    // Consultar un usuario por ID
    @Transactional(readOnly = true)
    public UsuarioResponseDTO obtenerPorId(Long id) {

        Usuario usuario = buscarUsuario(id);

        return convertirAResponseDTO(usuario);
    }

    // Actualizar información de un usuario
    @Transactional
    public UsuarioResponseDTO actualizar(
        Long id,
        UsuarioActualizarDTO datos
    ) {

        Usuario usuario = buscarUsuario(id);

        String correo = normalizarCorreo(datos.correo());

        if (usuarioRepository.existsByCorreoAndIdNot(correo, id)) {
            throw new ResourceAlreadyExistsException(
                "Otro usuario ya utiliza ese correo"
            );
        }

        usuario.setNombre(datos.nombre().trim());
        usuario.setCorreo(correo);
        usuario.setRol(datos.rol());
        usuario.setActivo(datos.activo());

        Usuario actualizado = usuarioRepository.save(usuario);

        return convertirAResponseDTO(actualizado);
    }

    // Registrar un cocinero
    @Transactional
    public UsuarioResponseDTO registrarCocinero(CocineroRequestDTO datos) {

        String correo = normalizarCorreo(datos.correo());

        if (usuarioRepository.existsByCorreo(correo)) {
            throw new ResourceAlreadyExistsException(
                "Ya existe un usuario registrado con ese correo"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setNombre(datos.nombre().trim());
        usuario.setCorreo(correo);

        usuario.setPasswordHash(
            passwordEncoder.encode(datos.password())
        );

        // El rol se establece desde el servidor.
        usuario.setRol(RolUsuario.COCINERO);

        usuario.setActivo(true);

        Usuario guardado = usuarioRepository.save(usuario);

        return convertirAResponseDTO(guardado);
    }

    // Buscar usuario por ID
    private Usuario buscarUsuario(Long id) {

        return usuarioRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "No se encontró el usuario con ID: " + id
            ));
    }

    // Normalizar correo electrónico
    private String normalizarCorreo(String correo) {
        return correo.trim().toLowerCase(Locale.ROOT);
    }

    // Convertir entidad a DTO de respuesta
    private UsuarioResponseDTO convertirAResponseDTO(Usuario usuario) {

        return new UsuarioResponseDTO(
            usuario.getId(),
            usuario.getNombre(),
            usuario.getCorreo(),
            usuario.getRol(),
            usuario.getActivo(),
            usuario.getFechaCreacion()
        );
    }
}
