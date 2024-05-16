package com.ufv.pfg.gestiondocs.service;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.vonage.client.VonageClient;
import com.vonage.client.sms.MessageStatus;
import com.vonage.client.sms.SmsSubmissionResponse;
import com.vonage.client.sms.messages.TextMessage;

@Service
public class SmsService {

    @Value("${vonage.api.key}")
    private String apiKey;

    @Value("${vonage.api.secret}")
    private String apiSecret;

    private VonageClient client;

    @PostConstruct
    public void init() {
        // Asegúrate de que las propiedades se inyectan antes de usarlas para construir el cliente
        client = VonageClient.builder().apiKey(apiKey).apiSecret(apiSecret).build();
    }

    public void sendSms(String to, String message) {
        // Agregar el prefijo +34 si no está presente en el número
        String phoneNumber = to.startsWith("+34") ? to : "+34" + to;

        // Crear el mensaje de texto y enviarlo
        TextMessage textMessage = new TextMessage("VonageNumber", phoneNumber, message); // Reemplaza 'VonageNumber' con tu número de Vonage

        SmsSubmissionResponse response = client.getSmsClient().submitMessage(textMessage);
        // Verificar si el mensaje fue entregado correctamente
        if (response.getMessages().get(0).getStatus() != MessageStatus.OK) {
            throw new RuntimeException("Failed to send SMS: " + response.getMessages().get(0).getErrorText());
        }
    }
}
