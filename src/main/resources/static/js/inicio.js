document.addEventListener('DOMContentLoaded', function() {
    updateDocumentStatus();
});

function updateDocumentStatus() {
    const token = getAuthToken(); // Asegúrate de obtener el token de autenticación adecuadamente.
    fetch('/api/documentos/document-status', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => response.json())
        .then(data => {
            updateDocumentTable(data);
        })
        .catch(error => console.error('Error fetching document status:', error));
}

function updateDocumentTable(statusCounts) {
    const tbody = document.querySelector('.table tbody');
    tbody.innerHTML = `<tr>
        <td>${statusCounts['Preparado'] || 0}</td>
        <td>${statusCounts['Enviado'] || 0}</td>
        <td>${statusCounts['Completado'] || 0}</td>
    </tr>`;
}

document.getElementById('fileSelect').addEventListener('click', function(event) {
    event.preventDefault();
    document.getElementById('fileInput').click();
});

document.getElementById('fileInput').addEventListener('change', function() {
    updateFileInfo();
});

function updateFileInfo() {
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');

    if (fileInput.files.length > 0) {
        let text = "Archivos seleccionados: <br>";
        for (let i = 0; i < fileInput.files.length; i++) {
            text += fileInput.files[i].name + "<br>"; // Añade cada nombre de archivo
        }
        fileInfo.innerHTML = text; // Actualiza el contenido del div
    } else {
        fileInfo.innerHTML = "No se ha seleccionado ningún archivo.";
    }
}

document.getElementById('uploadButton').addEventListener('click', function() {
    const files = document.getElementById('fileInput').files;
    if (files.length > 0) {
        Array.from(files).forEach(file => {
            uploadFile(file);
        });
    } else {
        showModal('Error', 'Por favor, selecciona al menos un archivo.');
    }
});

function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const token = getAuthToken();

    fetch('/api/documentos/upload', {
        method: 'POST',
        body: formData,
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (response.ok) {
                return response.text(); // Si la respuesta es exitosa, procede a procesar el texto
            } else {
                // Maneja diferentes tipos de errores según el código de estado HTTP
                return response.text().then(text => {
                    let errorMessage = `Error: ${response.status} ${response.statusText}`;
                    if (response.status === 413) {
                        errorMessage = "Error: El archivo es demasiado grande para subir.";
                    } else if (response.status === 401 || response.status === 403) {
                        errorMessage = "Error de autenticación: No tienes permisos para realizar esta operación.";
                    } else if (response.status === 500) {
                        errorMessage = "Error del servidor: Por favor intenta más tarde.";
                    }
                    throw new Error(errorMessage);
                });
            }
        })
        .then(data => {
            showModal('Éxito', 'Archivo subido correctamente.');
            updateDocumentStatus(); // Actualiza la tabla de estado de documentos
            fileInput.value = ''; // Limpia el input de archivo después de la subida
            updateFileInfo(); // Actualiza la información mostrada
        })
        .catch(error => {
            showModal('Error de Subida', error.message);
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

    // Función para obtener el token de la cookie
    function getAuthToken() {
        const cookieValue = document.cookie
            .split('; ') // Divide todas las cookies en pares de clave=valor
            .find(row => row.startsWith('authToken=')) // Encuentra la cookie llamada 'authToken'
            ?.split('=')[1]; // Divide la cadena por '=' y toma el valor (parte después de '=')

        return cookieValue ? decodeURIComponent(cookieValue) : null; // Decodifica y retorna el valor o null si no se encontró
    }
