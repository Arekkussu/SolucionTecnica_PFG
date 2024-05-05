package com.ufv.pfg.gestiondocs.service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.google.api.core.ApiFuture;
import com.google.cloud.firestore.*;
import com.google.firebase.cloud.FirestoreClient;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import com.ufv.pfg.gestiondocs.configuration.TwilioConfiguration;
import com.ufv.pfg.gestiondocs.model.ShareRequest;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.util.*;
import java.util.concurrent.ExecutionException;

@Service
public class DocumentService {

    @Autowired
    private Firestore db;

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private TwilioConfiguration twilioConfig;

    @Autowired
    private RestTemplate restTemplate;

    @PostConstruct
    public void initializeTwilio() {
        Twilio.init(twilioConfig.getAccountSid(), twilioConfig.getAuthToken());
    }

    // Método para compartir un documento con un usuario
    public String shareDocument(ShareRequest shareRequest, String userId) throws ExecutionException, InterruptedException {
        // Referencia al documento en Firestore
        DocumentReference docRef = db.collection("usuarios").document(userId)
                .collection("documentos").document(shareRequest.getDocumentId());

        // Obtener el documento de Firestore
        DocumentSnapshot documentSnapshot = docRef.get().get();

        if (documentSnapshot.exists()) {
            // Referencia a la clave de desencriptación en la colección de claves
            DocumentReference keyRef = db.collection("usuarios").document(userId)
                    .collection("claves").document(documentSnapshot.getId());
            // Obtener la clave de desencriptación
            DocumentSnapshot keySnapshot = keyRef.get().get();
            if (!keySnapshot.exists()) {
                throw new IllegalStateException("Clave de desencriptación no encontrada.");
            }

            String decryptionKey = keySnapshot.getString("clave");
            String accessLink = generateAccessLink(documentSnapshot, userId);

            // Enviar correo con el enlace
            sendEmail(shareRequest.getEmail(), "Acceso a Documento", "Puedes acceder al documento a través de SecureLink usando este enlace: " + accessLink);

            // Enviar SMS con la clave de desencriptación
            if (!shareRequest.getPhone().isEmpty()) {
                sendSms(shareRequest.getPhone(), "Tu clave de desencriptación de SecureLink es: " + decryptionKey);
            }

            // Actualizar el estado del documento a 'Enviado'
            updateDocumentStatus(userId, shareRequest.getDocumentId(), "Enviado");

            return "Invitación enviada correctamente al correo " + shareRequest.getEmail() + " y SMS enviado al número " + shareRequest.getPhone();
        } else {
            throw new IllegalStateException("Documento no encontrado.");
        }
    }

    // Método para generar un enlace de acceso temporal a un documento
    private String generateAccessLink(DocumentSnapshot documentSnapshot, String userId) {
        String documentId = documentSnapshot.getId();
        long expiryTime = System.currentTimeMillis() + (24 * 60 * 60 * 1000);  // 24 horas en milisegundos

        String token = JWT.create()
                .withSubject(userId)
                .withExpiresAt(new Date(expiryTime))
                .withClaim("docId", documentId)
                .withClaim("userId", userId)
                .sign(Algorithm.HMAC256(System.getenv("JWT_SECRET")));

        // URL que apunta a un endpoint específico donde se manejará la visualización del documento
        return "http://localhost:8080/view-document/" + documentId + "?token=" + token;
    }

    public void sendSms(String to, String message) {
        // Asegurarse de que el número tiene el prefijo internacional de España
        String phoneNumber = to.startsWith("+34") ? to : "+34" + to;
        Message.creator(
                new PhoneNumber(phoneNumber),
                new PhoneNumber(twilioConfig.getFromNumber()),
                message
        ).create();
    }

    // Método para enviar correos electrónicos
    public void sendEmail(String to, String subject, String content) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(content);
        mailSender.send(message);
    }

    // Método para actualizar el estado de un documento
    private void updateDocumentStatus(String userId, String documentId, String newStatus) {
        DocumentReference docRef = db.collection("usuarios").document(userId).collection("documentos").document(documentId);
        try {
            // Intenta actualizar el estado y asegura que la actualización se completa antes de continuar
            ApiFuture<WriteResult> writeResult = docRef.update("estado", newStatus);
            // Espera a que la actualización se complete
            writeResult.get();
            System.out.println("Documento actualizado correctamente. Nueva fecha de actualización: " + writeResult.get().getUpdateTime());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println("Actualización interrumpida: " + e.getMessage());
        } catch (ExecutionException e) {
            System.err.println("Error al actualizar el estado del documento: " + e.getCause());
        } catch (Exception e) {
            // Captura cualquier otro tipo de excepción que pueda ocurrir
            System.err.println("Excepción general al actualizar el estado: " + e.getMessage());
        }
    }
    // Método para obtener el estado de los documentos de un usuario
    public Map<String, Long> getDocumentStatusCounts(String userId) throws InterruptedException, ExecutionException {
        Firestore db = FirestoreClient.getFirestore();
        QuerySnapshot snapshot = db.collection("usuarios")
                .document(userId)
                .collection("documentos")
                .get()
                .get();

        Map<String, Long> statusCounts = new HashMap<>();
        for (QueryDocumentSnapshot document : snapshot.getDocuments()) {
            String estado = document.getString("estado");
            statusCounts.put(estado, statusCounts.getOrDefault(estado, 0L) + 1);
        }

        return statusCounts;
    }

    // Método para obtener todos los documentos de un usuario
    public List<Map<String, Object>> getAllDocumentsForUser(String userId) throws InterruptedException, ExecutionException {
        Firestore db = FirestoreClient.getFirestore();
        ApiFuture<QuerySnapshot> future = db.collection("usuarios")
                .document(userId)
                .collection("documentos")
                .get();
        List<QueryDocumentSnapshot> documents = future.get().getDocuments();
        List<Map<String, Object>> result = new ArrayList<>();

        for (QueryDocumentSnapshot document : documents) {
            Map<String, Object> docData = new HashMap<>();
            docData.put("id", document.getId()); // Asegurarse de incluir el ID del documento
            docData.put("nombre", document.getString("nombre"));
            docData.put("fecha", document.getDate("fecha").toString());
            docData.put("estado", document.getString("estado"));
            docData.put("url", document.getString("url"));
            result.add(docData);
        }

        return result;
    }

    public String decryptDocument(String documentId, String decryptionKey, String userId) throws Exception {
        // Obtener la clave de desencriptación almacenada
        DocumentReference keyRef = db.collection("usuarios").document(userId)
                .collection("claves").document(documentId);
        DocumentSnapshot keySnapshot = keyRef.get().get();
        if (keySnapshot.exists() && decryptionKey.equals(keySnapshot.getString("clave"))) {
            // Clave correcta, proceder a obtener y desencriptar el documento
            DocumentReference docRef = db.collection("usuarios").document(userId)
                    .collection("documentos").document(documentId);
            DocumentSnapshot docSnapshot = docRef.get().get();
            if (docSnapshot.exists()) {
                String encryptedUrl = docSnapshot.getString("url");
                byte[] encryptedData = downloadFile(encryptedUrl);
                byte[] decryptedData = EncryptionService.decryptFile(encryptedData, decryptionKey);
                return Base64.getEncoder().encodeToString(decryptedData);
            }
        }
        throw new IllegalArgumentException("Clave de desencriptación incorrecta o documento no encontrado.");
    }

    private byte[] downloadFile(String url) {
        try {
            ResponseEntity<byte[]> response = restTemplate.getForEntity(url, byte[].class);
            if (response.getStatusCode() == HttpStatus.OK) {
                return response.getBody();
            } else {
                // Manejo si el estado no es 200 OK
                throw new IOException("No se pudo descargar el archivo, respuesta HTTP: " + response.getStatusCode());
            }
        } catch (Exception e) {
            // Manejo de la excepción en caso de fallo en la descarga
            System.err.println("Error al descargar el archivo: " + e.getMessage());
            return new byte[0]; // O manejar de otra manera
        }
    }
}
