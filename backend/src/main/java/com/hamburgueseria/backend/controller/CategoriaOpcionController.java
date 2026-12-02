
package com.hamburgueseria.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.hamburgueseria.backend.dto.CategoriaOpcionResponseDTO;
import com.hamburgueseria.backend.dto.CategoriaOpcionesActualizarDTO;
import com.hamburgueseria.backend.service.CategoriaOpcionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/categorias")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class CategoriaOpcionController {

    private final CategoriaOpcionService categoriaOpcionService;

    @GetMapping("/{categoriaId}/opciones")
    public ResponseEntity<List<CategoriaOpcionResponseDTO>> listar(
        @PathVariable Long categoriaId
    ) {
        return ResponseEntity.ok(
            categoriaOpcionService.listarPorCategoria(categoriaId)
        );
    }

    @PutMapping("/{categoriaId}/opciones")
    public ResponseEntity<List<CategoriaOpcionResponseDTO>> actualizar(
        @PathVariable Long categoriaId,
        @Valid @RequestBody CategoriaOpcionesActualizarDTO request
    ) {
        return ResponseEntity.ok(
            categoriaOpcionService.actualizarOpciones(
                categoriaId,
                request.opciones()
            )
        );
    }
}
