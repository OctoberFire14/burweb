package com.hamburgueseria.backend.exception;

import com.hamburgueseria.backend.dto.ErrorResponseDTO;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {
    
    // Error 404: recurso no encontrado
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponseDTO> manejarNoEncontrado(
            ResourceNotFoundException ex,
            HttpServletRequest request) {

        return construirRespuesta(
                HttpStatus.NOT_FOUND,
                ex.getMessage(),
                request.getRequestURI()
        );
    }

    // Error 400: argumentos o datos incorrectos
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponseDTO> manejarArgumentoInvalido(
            IllegalArgumentException ex,
            HttpServletRequest request) {

        return construirRespuesta(
                HttpStatus.BAD_REQUEST,
                ex.getMessage(),
                request.getRequestURI()
        );
    }

    // Error 400: fallaron las validaciones de los DTO
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponseDTO> manejarValidaciones(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        String mensaje = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error ->
                    error.getField() + ": " + error.getDefaultMessage()
                )
                .collect(Collectors.joining("; "));

        return construirRespuesta(
                HttpStatus.BAD_REQUEST,
                mensaje,
                request.getRequestURI()
        );
    }

    // Error 400: JSON incorrecto o mal formado
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponseDTO> manejarJsonInvalido(
            HttpMessageNotReadableException ex,
            HttpServletRequest request) {

        return construirRespuesta(
                HttpStatus.BAD_REQUEST,
                "El formato JSON enviado es incorrecto o contiene datos incompatibles",
                request.getRequestURI()
        );
    }

    // Error 400: fallaron validaciones de parametros
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponseDTO> manejarRestricciones(
            ConstraintViolationException ex,
            HttpServletRequest request) {

        return construirRespuesta(
                HttpStatus.BAD_REQUEST,
                ex.getMessage(),
                request.getRequestURI()
        );
    }

    // Error 409: conflicto con la integridad de la base de datos
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponseDTO> manejarIntegridad(
            DataIntegrityViolationException ex,
            HttpServletRequest request) {

        String sqlState = obtenerSqlState(ex);

        HttpStatus status;
        String mensaje;

        switch (sqlState != null ? sqlState : "") {

            case "23505":
                status = HttpStatus.CONFLICT;
                mensaje = "El registro ya existe. No se permiten datos duplicados.";
                break;

            case "23503":
                status = HttpStatus.CONFLICT;
                mensaje = "No se puede realizar la operacion porque existen registros relacionados.";
                break;

            case "23502":
                status = HttpStatus.BAD_REQUEST;
                mensaje = "Falta proporcionar un campo obligatorio.";
                break;

            case "23514":
                status = HttpStatus.BAD_REQUEST;
                mensaje = "Los datos proporcionados incumplen una restriccion de la base de datos.";
                break;

            default:
                status = HttpStatus.CONFLICT;
                mensaje = "La operacion no puede realizarse debido a una restriccion de integridad.";
                break;
        }

        return construirRespuesta(
                status,
                mensaje,
                request.getRequestURI()
        );
    }

    @ExceptionHandler(ResourceAlreadyExistsException.class)
    public ResponseEntity<ErrorResponseDTO> manejarDuplicado(
            ResourceAlreadyExistsException ex,
            HttpServletRequest request) {

        return construirRespuesta(
                HttpStatus.CONFLICT,
                ex.getMessage(),
                request.getRequestURI()
        );
    }

    // Error 500: cualquier error inesperado
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> manejarErrorGeneral(
            Exception ex,
            HttpServletRequest request) {

        // El detalle tecnico se conserva en la consola del backend
        ex.printStackTrace();

        return construirRespuesta(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Ocurrio un error interno en el servidor",
                request.getRequestURI()
        );
    }

    // Metodo auxiliar para construir las respuestas
    private ResponseEntity<ErrorResponseDTO> construirRespuesta(
            HttpStatus status,
            String mensaje,
            String path) {

        ErrorResponseDTO respuesta = new ErrorResponseDTO(
                LocalDateTime.now(),
                status.value(),
                status.getReasonPhrase(),
                mensaje,
                path
        );

        return ResponseEntity
                .status(status)
                .body(respuesta);
    }

    private String obtenerSqlState(Throwable ex) {

        Throwable actual = ex;

        while (actual != null) {

            if (actual instanceof SQLException sqlException) {
                return sqlException.getSQLState();
            }

            actual = actual.getCause();
        }

        return null;
    }
}
