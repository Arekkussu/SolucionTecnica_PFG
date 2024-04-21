package com.ufv.pfg.gestiondocs.model;

public class User {
    private String displayName; // Nombre completo del usuario
    private String email; // Correo electrónico del usuario
    private String password; // Contraseña del usuario
    private String token; // JWT Token para la autenticación con Firebase

    // Constructor por defecto necesario para la deserialización de Jackson
    public User() {
    }

    // Constructor con todos los campos
    public User(String displayName, String email, String password, String token) {
        this.displayName = displayName;
        this.email = email;
        this.password = password;
        this.token = token;
    }

    // Getters
    public String getDisplayName() {
        return displayName;
    }

    public String getEmail() {
        return email;
    }

    public String getPassword() {
        return password;
    }

    public String getToken() {
        return token;
    }

    // Setters
    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
