package com.hamburgueseria.backend.model;

import com.hamburgueseria.backend.model.enums.TipoModificacion;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "modificaciones_detalle")
@Getter
@Setter
public class ModificacionDetalle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "detalle_pedido_id", nullable = false)
    private DetallePedido detallePedido;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ingrediente_id")
    private Ingrediente ingrediente;

    @Column(name = "nombre_ingrediente", nullable = false, length = 100)
    private String nombreIngrediente;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_modificacion", nullable = false, length = 15)
    private TipoModificacion tipoModificacion;

    @Column(name = "ajuste_precio", nullable = false, precision = 10, scale = 2)
    private BigDecimal ajustePrecio;
}