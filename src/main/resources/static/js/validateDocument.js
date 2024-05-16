document.getElementById('decryptionForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevenir el comportamiento de envío predeterminado

    const decryptionKey = document.getElementById('decryptionKey').value;
    const documentId = document.getElementById('documentId').value;
    const userId = document.getElementById('userId').value;
    const viewingTimeHours = parseInt(document.getElementById('viewingTime').value, 10);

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
            document.getElementById('titulo').style.display = 'none';
            document.getElementById('formulario').style.display = 'none';
            document.getElementById('countdown').style.display = 'block';

            mostrarPDF(data);

            startTimer(viewingTimeHours, document.getElementById('timer'), documentId, userId);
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

function startTimer(duration, display, documentId, userId) {
    let timer = duration * 3600, hours, minutes, seconds;
    let intervalId = setInterval(function () {
        hours = parseInt(timer / 3600, 10);
        minutes = parseInt((timer % 3600) / 60, 10);
        seconds = parseInt(timer % 60, 10);

        hours = hours < 10 ? "0" + hours : hours;
        minutes = minutes < 10 ? "0" + minutes : minutes;
        seconds = seconds < 10 ? "0" + seconds : seconds;

        display.textContent = hours + ":" + minutes + ":" + seconds;

        if (--timer < 0) {
            clearInterval(intervalId);  // Detener el intervalo
            document.getElementById('pdfContainer').innerHTML = '';
            document.getElementById('pdfContainer').style.display = 'none';
            document.getElementById('countdown').style.display = 'none';
            showModal('Tiempo de visualización agotado', 'El tiempo de visualización del documento ha expirado si desea seguir viendo el documento solicite de nuevo el acceso.');
            // Llamar a la API para cambiar el estado del documento a "Completado"
            //updateDocumentStatus(documentId, userId);
        }
    }, 1000);
}

function updateDocumentStatus(documentId, userId) {
    fetch(`/api/documentos/update-status/${documentId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            userId: userId,
            newStatus: 'Completado'
        })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error al actualizar el estado del documento');
            }
            return response.json();
        })
        .then(data => console.log('Estado del documento actualizado:', data))
        .catch(error => console.error('Error:', error));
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