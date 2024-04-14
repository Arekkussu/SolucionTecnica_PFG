package com.ufv.pfg.gestiondocs.controller;
import com.ufv.pfg.gestiondocs.model.User;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.UserRecord;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        UserRecord.CreateRequest request = new UserRecord.CreateRequest()
                .setEmail(user.getEmail())
                .setEmailVerified(false)
                .setPassword(user.getPassword())
                .setDisplayName(user.getDisplayName())
                .setDisabled(false);
        try {
            UserRecord createUserRecord = FirebaseAuth.getInstance().createUser(request);
            return ResponseEntity.ok(Map.of("message", "Usuario registrado con UID: " + createUserRecord.getUid()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error al registrar el usuario: " + e.getMessage()));
        }
    }


}
