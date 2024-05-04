package com.ufv.pfg.gestiondocs.configuration;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMVConfig implements WebMvcConfigurer{
    private final FirebaseInterceptor firebaseInterceptor;

    @Autowired
    public WebMVConfig(FirebaseInterceptor firebaseInterceptor) {
        this.firebaseInterceptor = firebaseInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(firebaseInterceptor)
                .addPathPatterns("/Inicio","/Documentos", "/Configuracion","/view-document") // Protege las rutas privadas
                .excludePathPatterns("/login", "/register", "/", "/home"); // Excluye las rutas públicas
    }

}
