package com.hamburgueseria.backend.controller;

import com.hamburgueseria.backend.dto.LoginRequestDTO;
import com.hamburgueseria.backend.dto.LoginResponseDTO;
import com.hamburgueseria.backend.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // Iniciar sesión
    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(
            @Valid @RequestBody LoginRequestDTO request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        return ResponseEntity.ok(
            authService.login(request, httpRequest, httpResponse)
        );
    }

    // Consultar usuario autenticado
    @GetMapping("/me")
    public ResponseEntity<LoginResponseDTO> obtenerUsuario() {

        return ResponseEntity.ok(
            authService.obtenerUsuarioAutenticado()
        );
    }

    // Cerrar sesión
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            HttpServletRequest request) {

        authService.logout(request);

        return ResponseEntity.noContent().build();
    }
}