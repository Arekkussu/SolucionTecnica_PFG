package com.ufv.pfg.gestiondocs.service;

import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.cloud.firestore.QuerySnapshot;
import com.google.firebase.cloud.FirestoreClient;
import org.springframework.stereotype.Service;

import java.util.HashMap;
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
}
