package com.hamburgueseria.backend.service;

import com.hamburgueseria.backend.dto.LoginRequestDTO;
import com.hamburgueseria.backend.dto.LoginResponseDTO;
import com.hamburgueseria.backend.model.Usuario;
import com.hamburgueseria.backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;

    // Iniciar sesión
    @Transactional(readOnly = true)
    public LoginResponseDTO login(
            LoginRequestDTO datos,
            HttpServletRequest request,
            HttpServletResponse response) {

        String correo = datos.correo().trim().toLowerCase(Locale.ROOT);

        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                correo,
                datos.password()
            )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        HttpSession session = request.getSession(true);

        session.setAttribute(
            HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
            SecurityContextHolder.getContext()
        );

        Usuario usuario = usuarioRepository.findByCorreo(correo)
            .orElseThrow();

        return new LoginResponseDTO(
            usuario.getId(),
            usuario.getNombre(),
            usuario.getCorreo(),
            usuario.getRol()
        );
    }

    // Obtener usuario autenticado
    @Transactional(readOnly = true)
    public LoginResponseDTO obtenerUsuarioAutenticado() {

        Authentication authentication =
            SecurityContextHolder.getContext().getAuthentication();

        String correo = authentication.getName();

        Usuario usuario = usuarioRepository.findByCorreo(correo)
            .orElseThrow();

        return new LoginResponseDTO(
            usuario.getId(),
            usuario.getNombre(),
            usuario.getCorreo(),
            usuario.getRol()
        );
    }

    // Cerrar sesión
    public void logout(HttpServletRequest request) {

        SecurityContextHolder.clearContext();

        HttpSession session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }
    }
}