package com.ufv.pfg.gestiondocs.controller;


import com.auth0.jwt.interfaces.DecodedJWT;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;

import java.util.Date;


@Controller
public class ViewController {

    @GetMapping("/")
    public String index() {
        return "home";
    }

    @GetMapping("/home")
    public String home() {
        return "home";
    }

    @GetMapping("/login")
    public String login(@RequestParam(value = "error", required = false) String error, Model model) {
        if (error != null) {
            model.addAttribute("errorMessage", error);
        }
        return "login";
    }
    @GetMapping("/register")
    public String register() {
        return "register";
    }

    @GetMapping("/Inicio")
    public String dashboard() {
        return "Inicio";
    }

    @GetMapping("/Documentos")
    public String documentos() {
        return "Documentos";
    }

    @GetMapping("/Configuracion")
    public String configuracion() {
        return "Configuracion";
    }

    @GetMapping("/view-document/{documentId}")
    public String viewDocument(@PathVariable String documentId, @RequestParam String token, Model model) {
        try {
            // Verificar el token JWT
            DecodedJWT jwt = JWT.require(Algorithm.HMAC256(System.getenv("JWT_SECRET")))
                    .build()
                    .verify(token);

            // Comprobar la expiración y el documento ID en el claim
            if (jwt.getExpiresAt().before(new Date())) {
                throw new RuntimeException("Token expirado");
            }

            if (!jwt.getClaim("docId").asString().equals(documentId)) {
                throw new RuntimeException("Documento ID no coincide");
            }

            // Extraer el userId del token
            String userId = jwt.getClaim("userId").asString();
            if (userId == null) {
                throw new RuntimeException("UserID no encontrado en el token");
            }

            //Extraer el tiempo de expiración del token
            int viewingTime = jwt.getClaim("viewingTime").asInt();
            if (viewingTime == 0) {
                throw new RuntimeException("Tiempo de visualización no encontrado en el token");
            }

            // Agregar el ID del documento y el userId al modelo para usarlo en la vista
            model.addAttribute("documentId", documentId);
            model.addAttribute("userId", userId);  // Agregar el userId al modelo
            model.addAttribute("viewingTime", viewingTime);  // Agregar el tiempo de visualización al modelo

            return "ViewDocument"; // Nombre del archivo HTML en tus recursos estáticos o plantillas
        } catch (JWTVerificationException e) {
            // Manejar la excepción si el token es inválido o expirado
            model.addAttribute("message", "Enlace inválido o expirado. Por favor, solicite un nuevo enlace de acceso.");
            return "errorPage"; // Redirigir a una página de error
        }
    }
}
