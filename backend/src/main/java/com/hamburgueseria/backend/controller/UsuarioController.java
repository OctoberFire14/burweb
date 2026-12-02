package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.UsuarioResponseDTO;
import com.hamburgueseria.backend.dto.CocineroRequestDTO;
import com.hamburgueseria.backend.dto.UsuarioActualizarDTO;
import com.hamburgueseria.backend.service.UsuarioService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    // Registrar un cocinero
    @PostMapping("/cocineros")
    public ResponseEntity<UsuarioResponseDTO> registrarCocinero(
            @Valid @RequestBody CocineroRequestDTO request) {

        UsuarioResponseDTO respuesta =
            usuarioService.registrarCocinero(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    // Consultar todos los usuarios
    @GetMapping
    public ResponseEntity<List<UsuarioResponseDTO>> obtenerTodos() {

        return ResponseEntity.ok(usuarioService.listar());
    }

    // Consultar un usuario por ID
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> obtenerPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(usuarioService.obtenerPorId(id));
    }

    // Actualizar información de un usuario
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioActualizarDTO request) {

        return ResponseEntity.ok(
                usuarioService.actualizar(id, request)
        );
    }
}