package com.ufv.pfg.gestiondocs.service;

import com.google.api.core.ApiFuture;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.cloud.firestore.QuerySnapshot;
import com.google.firebase.cloud.FirestoreClient;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutionException;
@Service
public class DocumentService {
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
            docData.put("nombre", document.getString("nombre"));
            docData.put("fecha", document.getDate("fecha").toString());
            docData.put("estado", document.getString("estado"));
            docData.put("url", document.getString("url"));
            result.add(docData);
        }

        return result;
    }
}
