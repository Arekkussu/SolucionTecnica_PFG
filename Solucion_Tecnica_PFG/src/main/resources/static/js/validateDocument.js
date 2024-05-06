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
            // Ocultar formulario y encabezado
            document.getElementById('titulo').style.display = 'none';
            document.getElementById('formulario').style.display = 'none';

            mostrarPDF(data);
        })
        .catch(error => {
            console.error('Error:', error);
            showModal('Error', 'La clave de desencriptación es incorrecta.');
        });
});

function mostrarPDF(dataBase64) {
    const loadingTask = pdfjsLib.getDocument({data: atob(dataBase64)});
    loadingTask.promise.then(function(pdf) {
        const container = document.getElementById('pdfContainer');
        container.style.width = '80%'; // Ajustar ancho del contenedor
        container.style.margin = 'auto'; // Centrar contenedor
        container.innerHTML = ''; // Clear any previous content

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            pdf.getPage(pageNum).then(function(page) {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const viewport = page.getViewport({scale: 1});
                canvas.height = viewport.height;
                canvas.width = viewport.width;
                container.appendChild(canvas);

                page.render({
                    canvasContext: ctx,
                    viewport: viewport
                });
            });
        }
    });
}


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