//import pdfjsLib from 'https://unpkg.com/pdfjs-dist/es5/build/pdf.js';

document.getElementById('decryptionForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevenir el comportamiento de envío predeterminado

    const decryptionKey = document.getElementById('decryptionKey').value;
    const documentId = document.getElementById('documentId').value;
    const userId = document.getElementById('userId').value;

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
            return response.text();
        })
        .then(data => {
            // Ocultar el formulario y otros elementos no deseados
            document.getElementById('formContainer').style.display = 'none';
            document.getElementById('headerContainer').style.display = 'none';

            // Usar PDF.js para mostrar el PDF
            const loadingTask = pdfjsLib.getDocument({data: atob(data)});
            loadingTask.promise.then(function(pdf) {
                pdf.getPage(1).then(function(page) {
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    const viewport = page.getViewport({scale: 1.5});
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;

                    page.render({
                        canvasContext: context,
                        viewport: viewport
                    }).promise.then(function() {
                        // Mostrar el canvas en lugar del iframe
                        document.body.appendChild(canvas);
                    });
                });
            });
        })
        .catch(error => {
            console.error('Error:', error);
            showModal('Error', 'La clave de desencriptación es incorrecta.');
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