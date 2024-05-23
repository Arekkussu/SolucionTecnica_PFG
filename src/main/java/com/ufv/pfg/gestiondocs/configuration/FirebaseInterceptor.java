package com.ufv.pfg.gestiondocs.configuration;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.ModelAndView;

import java.io.IOException;
import java.net.URLEncoder;

@Component
public class FirebaseInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String token = null;

        // Leer la cookie
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("authToken".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }

        // Verificar el token
        if (token != null && !token.isEmpty()) {
            try {
                FirebaseToken decodedToken = FirebaseAuth.getInstance().verifyIdToken(token);
                request.setAttribute("uid", decodedToken.getUid());
                return true;
            } catch (FirebaseAuthException e) {
                System.out.println("Error verifying Firebase token: " + e.getMessage());
                redirectToLogin(response, "Token inválido o expirado. Por favor, inicie sesión nuevamente.");
                return false;
            }
        } else {
            System.out.println("No authToken cookie found");
            redirectToLogin(response, "No se encontró el token de autenticación. Por favor, inicie sesión nuevamente.");
            return false;
        }
    }

    private void redirectToLogin(HttpServletResponse response, String message) throws IOException {
        response.sendRedirect("/login?error=" + URLEncoder.encode(message, "UTF-8"));
    }

    @Override
    public void postHandle(HttpServletRequest request, HttpServletResponse response, Object handler, ModelAndView modelAndView) throws Exception {
        // No es necesario implementar este método
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        // No es necesario implementar este método
    }
}
