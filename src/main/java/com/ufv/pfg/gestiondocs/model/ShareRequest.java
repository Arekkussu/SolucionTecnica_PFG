package com.ufv.pfg.gestiondocs.model;

import com.google.firebase.database.annotations.NotNull;

public class ShareRequest {
    private String documentId;

    private String email;

    private String phone;

    private int viewingTime;

    // Getters y setters
    public String getDocumentId() {
        return documentId;
    }

    public void setDocumentId(String documentId) {
        this.documentId = documentId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public int getViewingTime() {
        return viewingTime;
    }

    public void setViewingTime(int viewingTime) {
        this.viewingTime = viewingTime;
    }
}