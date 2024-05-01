package com.ufv.pfg.gestiondocs.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;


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
    public String login() {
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
}
