document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('decryptionForm').addEventListener('submit', function(event) {
        event.preventDefault();
        const decryptionKey = document.getElementById('decryptionKey').value;
        const documentId = new URLSearchParams(window.location.search).get('docId');

        // Llamar al backend para validar la clave
        fetch(`/api/documentos/validate-decryption-key?documentId=${documentId}&decryptionKey=${decryptionKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Si la clave es correcta, mostrar el documento
                    document.getElementById('documentViewer').src = data.documentUrl;
                    document.getElementById('documentViewer').style.display = 'block';
                } else {
                    alert('Clave de desencriptación incorrecta.');
                }
            })
            .catch(error => {
                console.error('Error al validar la clave:', error);
            });
    });
});