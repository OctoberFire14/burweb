package com.hamburgueseria.backend.repository;

import com.hamburgueseria.backend.model.Usuario;
import com.hamburgueseria.backend.model.enums.RolUsuario;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByCorreo(String correo);

    boolean existsByCorreo(String correo);

    boolean existsByCorreoAndIdNot(String correo, Long id);

    boolean existsByRol(RolUsuario rol);

    List<Usuario> findByRolAndActivoTrue(RolUsuario rol);

}