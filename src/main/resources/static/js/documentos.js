    document.addEventListener('DOMContentLoaded', function() {
        fetchDocuments(); // Cargar todos los documentos inicialmente

        // Manejar cambios en el menú desplegable
        document.getElementById('documentFilter').addEventListener('change', function() {
            const selectedStatus = this.value;
            fetchDocuments(selectedStatus); // Llamar a fetchDocuments con el filtro aplicado
        });
    });

    function fetchDocuments(statusFilter = '') {
        const token = getAuthToken();
        fetch('/api/documentos/document-list', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                let filteredData = data;
                if (statusFilter) {
                    filteredData = data.filter(doc => doc.estado === statusFilter);
                }
                updateDocumentsTable(filteredData);
            })
            .catch(error => {
                console.error('Error fetching documents:', error);
            });
    }

    function updateDocumentsTable(documents) {
        const tableBody = document.getElementById('documentsTableBody');
        tableBody.innerHTML = ''; // Limpiar la tabla antes de rellenarla

        documents.forEach(doc => {
            const row = tableBody.insertRow();
            const nameCell = row.insertCell(0);
            const dateCell = row.insertCell(1);
            const statusCell = row.insertCell(2);
            const actionCell = row.insertCell(3);

            nameCell.textContent = doc.nombre.replace('.enc', '');
            dateCell.textContent = formatDate(doc.fecha);
            statusCell.textContent = doc.estado;

            // Comprobar el estado del documento antes de añadir el botón de acción
            if (doc.estado !== 'Enviado') {
                const shareButton = document.createElement('button');
                shareButton.textContent = 'Compartir';
                shareButton.classList.add('btn', 'btn-primary');
                shareButton.setAttribute('data-toggle', 'modal');
                shareButton.setAttribute('data-target', '#shareDocumentModal');
                shareButton.setAttribute('data-doc-id', doc.id); // Asignar el ID del documento al botón
                shareButton.onclick = function() {
                    showShareModal(doc.id);
                };
                actionCell.appendChild(shareButton);
            } else {
                actionCell.textContent = 'Enlace Enviado';
            }
        });
    }

    function showShareModal(docId) {
        const modalDocIdInput = document.getElementById('document-id');
        modalDocIdInput.value = docId; // Establecer el ID del documento

        $('#shareDocumentModal').modal('show'); // Muestra el modal
    }

    document.addEventListener('DOMContentLoaded', function() {
        document.getElementById('shareDocumentForm').addEventListener('submit', function(event) {
            event.preventDefault();

            const documentId = document.getElementById('document-id').value;
            const email = document.getElementById('recipient-email').value;
            const phone = document.getElementById('recipient-phone').value;
            const hours = parseInt(document.getElementById('viewing-hours').value, 10);
            const minutes = parseInt(document.getElementById('viewing-minutes').value, 10);

            // Validar que el tiempo de visualización no sea 0 horas y 0 minutos
            if (hours === 0 && minutes === 0) {
                document.getElementById('time-validation-message').style.display = 'block';
                return; // Salir de la función si la validación falla
            } else {
                document.getElementById('time-validation-message').style.display = 'none';
            }

            const totalViewingTimeInMinutes = (hours * 60) + minutes;

            // Crear el objeto que se enviará al servidor
            const shareData = {
                documentId: documentId,
                email: email,
                phone: phone,
                viewingTime: totalViewingTimeInMinutes
            };

            // Obtener el token de la cookie
            const token = getAuthToken();

            // Realizar la solicitud POST
            fetch('/api/documentos/share', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(shareData) // Convertir el objeto de datos en una cadena JSON
            })
                .then(response => {
                    if (response.ok) {
                        return response.text();
                    } else {
                        throw new Error('Failed to share document');
                    }
                })
                .then(data => {
                    // Mostrar mensaje de éxito
                    showModal('Éxito', 'La invitación ha sido enviada con éxito.');
                    fetchDocuments(); // Recargar la tabla de documentos para reflejar los cambios
                })
                .catch(error => {
                    // Mostrar mensaje de error
                    showModal('Error', 'Hubo un problema al enviar la invitación: ' + error);
                })
                .finally(() => {
                    $('#shareDocumentModal').modal('hide'); // Ocultar el modal después de enviar los datos
                });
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
    // Función para formatear la fecha en formato dd/mm/yyyy
    function formatDate(dateString) {
        // Ajustar la zona horaria para el análisis correcto de la fecha en JavaScript
        const adjustedDateString = dateString.replace(/CEST/g, '+0200');
        const date = new Date(adjustedDateString);

        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit'
        }) + ' - ' + date.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    }

    // Función para obtener el token de la cookie
    function getAuthToken() {
        const cookieValue = document.cookie
            .split('; ') // Divide todas las cookies en pares de clave=valor
            .find(row => row.startsWith('authToken=')) // Encuentra la cookie llamada 'authToken'
            ?.split('=')[1]; // Divide la cadena por '=' y toma el valor (parte después de '=')

        return cookieValue ? decodeURIComponent(cookieValue) : null; // Decodifica y retorna el valor o null si no se encontró
    }
