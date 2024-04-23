package com.ufv.pfg.gestiondocs.controller;


import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.storage.*;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.cloud.FirestoreClient;
import com.google.firebase.cloud.StorageClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import java.io.IOException;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutionException;

@RestController
@RequestMapping("/api/documentos")
public class DocumentController {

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

    // Método para cargar el archivo
    public String handleFileUpload(MultipartFile file, String authToken) throws IOException, FirebaseAuthException, InterruptedException, ExecutionException {
        // Verificar y decodificar el token de autenticación para obtener el UID del usuario
        FirebaseToken decodedToken = FirebaseAuth.getInstance().verifyIdToken(authToken);
        String userId = decodedToken.getUid();

        // Obtener el cliente de almacenamiento de Firebase
        StorageClient storageClient = StorageClient.getInstance();

        // Ruta donde se guardará el archivo
        String blobPath = "usuarios/" + userId + "/documentos" + "/" + file.getOriginalFilename();

        // Subir el archivo al bucket de Firebase Storage
        Blob blob = storageClient.bucket().create(blobPath, file.getInputStream(), file.getContentType());

        // URL para acceder al archivo
        String fileUrl = blob.getMediaLink();

        // Guardar metadatos del archivo en Firestore
        DocumentReference docRef = FirestoreClient.getFirestore().collection("usuarios").document(userId).collection("documentos").document();
        Map<String, Object> docData = new HashMap<>();
        docData.put("nombre", file.getOriginalFilename());
        docData.put("fecha", new Date());
        docData.put("estado", "Preparado");
        docData.put("url", fileUrl);

        // Asynchronous write to Firestore
        docRef.set(docData).get(); // Wait for completion to ensure it is done before returning

        return fileUrl; // Devolver la URL del archivo subido
    }
}
