package com.ufv.pfg.gestiondocs.controller;

import com.ufv.pfg.gestiondocs.model.ShareRequest;
import com.ufv.pfg.gestiondocs.service.EncryptionService;
import com.ufv.pfg.gestiondocs.service.DocumentService;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.storage.*;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.cloud.FirestoreClient;
import com.google.firebase.cloud.StorageClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;

import javax.crypto.SecretKey;
import java.io.ByteArrayInputStream;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documentos")
public class DocumentController {

    private final DocumentService documentService;

    @Autowired
    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @PostMapping("/update-status/{documentId}")
    public ResponseEntity<String> updateDocumentStatus(@PathVariable String documentId, @RequestBody Map<String, String> statusRequest) {
        try {
            String userId = statusRequest.get("userId");
            String newStatus = statusRequest.get("newStatus");

            documentService.updateDocumentStatus(userId, documentId, newStatus);

            return ResponseEntity.ok("Estado del documento actualizado a " + newStatus);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error al actualizar el estado del documento: " + e.getMessage());
        }
    }

    @PostMapping("/validate-decryption-key/{documentId}")
    public ResponseEntity<?> validateDecryptionKey(@PathVariable String documentId, @RequestBody Map<String, String> decryptionRequest) {
        try {
            String userId = decryptionRequest.get("userId");
            String decryptionKey = decryptionRequest.get("decryptionKey");

            // Verificar el estado del documento antes de proceder con la desencriptación
            if (documentService.isDocumentCompleted(documentId, userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("El tiempo de visualización del documento ha expirado.");
            }

            String base64Content = documentService.decryptDocument(documentId, decryptionKey, userId);

            return ResponseEntity.ok().body(base64Content);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Error al desencriptar: " + e.getMessage());
        }
    }

    // Método para obtener el estado de los documentos de un usuario
    @GetMapping("/document-status")
    public ResponseEntity<Map<String, Long>> getDocumentStatus(@RequestHeader("Authorization") String authToken) {
        try {
            // Extraer el token JWT real excluyendo el prefijo "Bearer "
            String jwtToken = authToken.startsWith("Bearer ") ? authToken.substring(7) : authToken;
            String userId = extractUserIdFromAuthToken(jwtToken); // Función que extrae el UID del token.
            Map<String, Long> statusCounts = documentService.getDocumentStatusCounts(userId);
            return ResponseEntity.ok(statusCounts);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new HashMap<>());
        }
    }

    // Método para obtener todos los documentos de un usuario
    @GetMapping("/document-list")
    public ResponseEntity<List<Map<String, Object>>> getAllDocuments(@RequestHeader("Authorization") String authToken) {
        try {
            String jwtToken = authToken.startsWith("Bearer ") ? authToken.substring(7) : authToken;
            String userId = extractUserIdFromAuthToken(jwtToken);
            List<Map<String, Object>> documents = documentService.getAllDocumentsForUser(userId);
            return ResponseEntity.ok(documents);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/share")
    public ResponseEntity<String> shareDocument(@RequestBody ShareRequest shareRequest, @RequestHeader("Authorization") String authToken) {
        try {
            String jwtToken = authToken.startsWith("Bearer ") ? authToken.substring(7) : authToken;
            String userId = extractUserIdFromAuthToken(jwtToken);

            // Llamamos al servicio para compartir el documento
            String result = documentService.shareDocument(shareRequest, userId);
            return ResponseEntity.ok("Documento compartido correctamente: " + result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error al compartir el documento: " + e.getMessage());
        }
    }

    // Método para subir un archivo encriptado
    @PostMapping("/upload")
    public ResponseEntity<String> uploadDocument(@RequestParam("file") MultipartFile file,
                                                 @RequestHeader("Authorization") String authToken) {
        if (!file.isEmpty()) {
            try {
                // Extraer el token JWT real excluyendo el prefijo "Bearer "
                String jwtToken = authToken.startsWith("Bearer ") ? authToken.substring(7) : authToken;
                String result = handleFileUpload(file, jwtToken);
                return ResponseEntity.ok("Archivo subido correctamente: " + result);
            } catch (Exception e) {
                e.printStackTrace();
                return ResponseEntity.status(500).body("Error al subir archivo: " + e.getMessage());
            }
        }
        return ResponseEntity.badRequest().body("Archivo no proporcionado");
    }

    // Método para cargar el archivo encriptado
    public String handleFileUpload(MultipartFile file, String authToken) throws Exception {
        // Verificar y decodificar el token de autenticación para obtener el UID del usuario
        String userId = extractUserIdFromAuthToken(authToken); // Función que extrae el UID del token.

        // Generar la clave de encriptación utilizando tu clase de encriptación
        SecretKey key = EncryptionService.generateKey();

        // Encriptar el archivo utilizando tu clase de encriptación
        byte[] encryptedData = EncryptionService.encryptFile(file.getBytes(), key);

        // Codificar la clave para almacenamiento seguro
        String encodedKey = EncryptionService.encodeKey(key);

        // Obtener el cliente de almacenamiento de Firebase
        StorageClient storageClient = StorageClient.getInstance();

        // Ruta donde se guardará el archivo encriptado
        String blobPath = "usuarios/" + userId + "/documentos/" + file.getOriginalFilename() + ".enc";

        // Subir el archivo encriptado al bucket de Firebase Storage
        Blob blob = storageClient.bucket().create(blobPath, new ByteArrayInputStream(encryptedData), "application/octet-stream");

        // URL para acceder al archivo encriptado
        String fileUrl = blob.getMediaLink();

        // Guardar metadatos del archivo en Firestore
        DocumentReference docRef = FirestoreClient.getFirestore().collection("usuarios").document(userId).collection("documentos").document();
        Map<String, Object> docData = new HashMap<>();
        docData.put("nombre", file.getOriginalFilename() + ".enc");
        docData.put("fecha", new Date());
        docData.put("estado", "Preparado");
        docData.put("url", fileUrl);

        // Asynchronous write to Firestore for document metadata
        docRef.set(docData).get(); // Wait for completion to ensure it is done before returning

        // Guardar la clave de encriptación en una colección separada
        DocumentReference keyRef = FirestoreClient.getFirestore().collection("usuarios").document(userId).collection("claves").document(docRef.getId());
        Map<String, Object> keyData = new HashMap<>();
        keyData.put("clave", encodedKey); // Guardar la clave encriptada
        keyData.put("documentoId", docRef.getId());

        // Asynchronous write to Firestore for encryption key
        keyRef.set(keyData).get();

        return fileUrl; // Devolver la URL del archivo subido
    }

    // Método para extraer el UID del token de autenticación
    private String extractUserIdFromAuthToken(String authToken) throws FirebaseAuthException {
        // Suponiendo que el authToken ya viene sin el prefijo "Bearer "
        FirebaseToken decodedToken = FirebaseAuth.getInstance().verifyIdToken(authToken);
        return decodedToken.getUid();
    }
}
