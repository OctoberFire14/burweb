package com.hamburgueseria.backend.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
            )

            .securityContext(context -> context
                .requireExplicitSave(false)
            )

            .authorizeHttpRequests(auth -> auth

                // Autenticación
                .requestMatchers("/api/auth/login").permitAll()
                .requestMatchers("/api/auth/me", "/api/auth/logout")
                    .authenticated()

                // Administración de usuarios
                .requestMatchers("/api/usuarios/**")
                    .hasRole("ADMIN")

                // Administración del catálogo
                .requestMatchers(
                    "/api/categorias",
                    "/api/categorias/**",
                    "/api/productos",
                    "/api/productos/**",
                    "/api/ingredientes",
                    "/api/ingredientes/**"
                ).hasRole("ADMIN")

                // Registrar pedidos: solamente administrador
                .requestMatchers(HttpMethod.POST, "/api/pedidos/**")
                    .hasRole("ADMIN")

                // Consultar pedidos: administrador y cocinero
                .requestMatchers(HttpMethod.GET, "/api/pedidos/**")
                    .hasAnyRole("ADMIN", "COCINERO")

                // Actualizar pedidos: administrador y cocinero
                .requestMatchers(
                    HttpMethod.PUT, "/api/pedidos/**"
                ).hasAnyRole("ADMIN", "COCINERO")

                .requestMatchers(
                    HttpMethod.PATCH, "/api/pedidos/**"
                ).hasAnyRole("ADMIN", "COCINERO")

                .requestMatchers(HttpMethod.PATCH, "/api/pedidos/*/estado")
                    .hasAnyRole("ADMIN", "COCINERO")

                // Eliminar pedidos: solamente administrador
                .requestMatchers(HttpMethod.DELETE, "/api/pedidos/**")
                    .hasRole("ADMIN")

                .requestMatchers("/api/notificaciones/**")
                    .hasAnyRole("ADMIN", "COCINERO")

                .requestMatchers("/api/estadisticas/**")
                    .hasRole("ADMIN")

                // Cualquier otra ruta requiere autenticación
                .anyRequest().authenticated()
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
            List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
        );

        configuration.setAllowedHeaders(List.of("*"));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}