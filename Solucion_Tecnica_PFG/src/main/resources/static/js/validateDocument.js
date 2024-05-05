document.getElementById('decryptionForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevenir el comportamiento de envío predeterminado

    const decryptionKey = document.getElementById('decryptionKey').value;
    const documentId = document.getElementById('documentId').value;
    const userId = document.getElementById('userId').value;

    console.log(decryptionKey);
    console.log(documentId);
    console.log(userId);

    fetch(`/api/documentos/validate-decryption-key/${documentId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            decryptionKey: decryptionKey,
            documentId: documentId,
            userId: userId
        })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error en la validación');
            }
            return response.json();
        })
        .then(data => {
            // Procesar la data
            console.log(data);
        })
        .catch(error => {
            console.error('Error:', error);
        });
});

function showModal(title, message) {
    let modalTitle = document.getElementById("modalLabel");
    let modalMessage = document.getElementById("modalMessage");
    let modalButton = document.getElementById("modalButton");

    modalTitle.innerText = title;
    modalMessage.innerText = message;

    $('#messageModal').modal('show');

    // Añadir manejador de evento para ocultar el modal
    modalButton.onclick = function() {
        $('#messageModal').modal('hide');
    };
}