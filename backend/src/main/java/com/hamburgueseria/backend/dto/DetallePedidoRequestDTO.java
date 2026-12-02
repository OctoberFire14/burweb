package com.hamburgueseria.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record DetallePedidoRequestDTO(

    @NotNull(message = "El producto es obligatorio")
    @Positive(message = "El ID del producto debe ser positivo")
    Long productoId,

    @NotNull(message = "La cantidad es obligatoria")
    @Positive(message = "La cantidad debe ser mayor a cero")
    Integer cantidad,

    @Size(max = 30, message = "El término de cocción no puede superar 30 caracteres")
    String terminoCoccion,

    String indicaciones,

    List<@Valid ModificacionRequestDTO> modificaciones

) {}