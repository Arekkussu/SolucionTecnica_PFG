document.addEventListener("DOMContentLoaded", function() {
    var registerForm = document.querySelector("form");
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        var displayName = document.getElementById("floatingName").value;
        var email = document.getElementById("floatingInput").value;
        var password = document.getElementById("floatingPassword").value;
        var repeatPassword = document.getElementById("floatingRepeatPassword").value;

        // Verifica que las contraseñas coincidan
        if (password !== repeatPassword) {
            showModal('Error', 'Las contraseñas no coinciden.');
            return; // No continúa con el registro
        }

        // Verifica que el correo no esté vacío
        if (!email) {
            showModal('Error', 'Por favor ingresa un correo electrónico.');
            return; // No continúa con el registro
        }

        // Verifica que el nombre no esté vacío
        if (!displayName) {
            showModal('Error', 'Por favor ingresa tu nombre.');
            return; // No continúa con el registro
        }

        // Verifica que la contraseña no esté vacía
        if (!password) {
            showModal('Error', 'Por favor ingresa una contraseña.');
            return; // No continúa con el registro
        }

        var user = {
            displayName: displayName,
            email: email,
            password: password,
        };

        fetch('/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(user),
        })
            .then(response => {
                if (response.headers.get('content-type').includes('application/json')) {
                    return response.json(); // Solo parsea como JSON si la respuesta es de tipo JSON
                } else {
                    return response.text(); // De lo contrario, maneja como texto plano
                }
            })
            .then(data => {
                if (typeof data === 'object') {
                    showModal('Éxito', 'Registro exitoso. Serás redirigido al inicio de sesión.');
                    setTimeout(function() {
                        window.location.href = "/login";
                    }, 3000);
                } else {
                    // Si la respuesta es texto (y probablemente un mensaje de error), muéstralo.
                    showModal('Error', data);
                }
            })
            .catch((error) => {
                showModal('Error', error.message);
            });
    });

    // Función para mostrar el modal
    function showModal(title, message) {
        document.getElementById('modalLabel').textContent = title;
        document.getElementById('modalMessage').textContent = message;
        $('#messageModal').modal('show');
    }

    // Manejador de eventos para el botón "Aceptar" del modal
    document.getElementById('modalButton').addEventListener('click', function() {
        hideModal();
    });

    // Función para ocultar el modal
    function hideModal() {
        $('#messageModal').modal('hide');
    }
});