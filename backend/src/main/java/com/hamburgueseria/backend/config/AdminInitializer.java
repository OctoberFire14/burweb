package com.hamburgueseria.backend.config;

import com.hamburgueseria.backend.model.Usuario;
import com.hamburgueseria.backend.model.enums.RolUsuario;
import com.hamburgueseria.backend.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(
    name = "app.admin-init.enabled",
    havingValue = "true"
)
public class AdminInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin-init.nombre}")
    private String nombre;

    @Value("${app.admin-init.correo}")
    private String correo;

    @Value("${app.admin-init.password}")
    private String password;

    @Override
    @Transactional
    public void run(String... args) {

        if (usuarioRepository.existsByRol(RolUsuario.ADMIN)) {
            System.out.println("Ya existe un administrador. No se creó otro.");
            return;
        }

        if (nombre.isBlank() || correo.isBlank() || password.isBlank()) {
            throw new IllegalStateException(
                "Faltan los datos necesarios para inicializar el administrador."
            );
        }

        Usuario administrador = new Usuario();

        administrador.setNombre(nombre.trim());
        administrador.setCorreo(correo.trim().toLowerCase());
        administrador.setPasswordHash(passwordEncoder.encode(password));
        administrador.setRol(RolUsuario.ADMIN);
        administrador.setActivo(true);

        usuarioRepository.save(administrador);

        System.out.println("Administrador inicial creado correctamente.");
    }
}