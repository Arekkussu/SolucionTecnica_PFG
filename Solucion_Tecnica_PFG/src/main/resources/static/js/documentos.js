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
        tableBody.innerHTML = '';

        documents.forEach(doc => {
            const row = tableBody.insertRow();
            const nameCell = row.insertCell(0);
            const dateCell = row.insertCell(1);
            const statusCell = row.insertCell(2);
            const actionCell = row.insertCell(3);

            nameCell.textContent = doc.nombre.replace('.enc', '');
            dateCell.textContent = formatDate(doc.fecha);
            statusCell.textContent = doc.estado;

            const shareButton = document.createElement('button');
            shareButton.textContent = 'Compartir';
            shareButton.classList.add('btn', 'btn-primary');
            actionCell.appendChild(shareButton);
        });
    }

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

    function shareDocument(documentUrl) {
        console.log('Sharing document:', documentUrl);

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
