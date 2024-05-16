import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getAuth, updateEmail, sendPasswordResetEmail, onAuthStateChanged, sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyBBXk_Onn8UF3oltWglNEg1fhBQnQDALF8",
    authDomain: "link-31534.firebaseapp.com",
    projectId: "link-31534",
    storageBucket: "link-31534.appspot.com",
    messagingSenderId: "990443432675",
    appId: "1:990443432675:web:548873d6c18253fbb9b3d6",
    measurementId: "G-JLWR3M2N21"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.addEventListener('DOMContentLoaded', function() {
    const logoutButton = document.getElementById('logout-button');

    logoutButton.addEventListener('click', function() {
        document.cookie = 'authToken=; Max-Age=-99999999;';  // Elimina la cookie
        window.location.href = '/login';  // Redirecciona a la página de inicio de sesión
    });

    onAuthStateChanged(auth, (user) => {
        if (user) {
            // Usuario está autenticado
            const userEmailField = document.getElementById('user-email');
            const emailStatus = document.getElementById('email-status');
            const verifyEmailButton = document.getElementById('verify-email-button');

            userEmailField.value = user.email; // Mostrar el correo del usuario

            // Mostrar estado de verificación
            if (user.emailVerified) {
                emailStatus.className = 'alert alert-success';
                emailStatus.textContent = 'Correo verificado';
                verifyEmailButton.style.display = 'none'; // Ocultar botón si el correo está verificado
            } else {
                emailStatus.className = 'alert alert-danger';
                emailStatus.textContent = 'Correo no verificado';
                verifyEmailButton.style.display = 'block'; // Mostrar botón si el correo no está verificado
            }

            verifyEmailButton.addEventListener('click', () => {
                sendEmailVerification(user)
                    .then(() => {
                        showModal("Éxito", "Mensaje de verificación enviado correctamente. Revisa tu correo electrónico.")
                    }).catch((error) => {
                    showModal("Error", "Error al enviar el mensaje de verificación: " + error.message);
                });
            });
        } else {
            // No hay usuario autenticado
            console.log('No hay usuario autenticado');
        }
    });
});

window.addEventListener('DOMContentLoaded', () => {
    const changeEmailButton = document.querySelector('#change-email-button');
    const resetPasswordButton = document.querySelector('#reset-password-button');

    changeEmailButton?.addEventListener('click', function() {
        const newEmail = document.querySelector('[name="new-email"]').value; // Corregido de 'change-email-button' a 'new-email'
        const user = auth.currentUser;
        if (user && newEmail) {
            updateEmail(user, newEmail).then(() => {
                showModal("Éxito", "Correo electrónico actualizado correctamente.");
            }).catch(error => {
                showModal("Error", "Error al actualizar el correo electrónico: " + error.message);
            });
        } else {
            showModal("Error", "No hay usuario autenticado o el correo está vacío.");
        }
    });

    resetPasswordButton?.addEventListener('click', function() {
        const emailAddress = document.querySelector('[name="email-for-reset"]').value; // Corregido de 'reset-password-button' a 'email-for-reset'
        sendPasswordResetEmail(auth, emailAddress).then(() => {
            showModal("Éxito", "Mensaje de restablecimiento de contraseña enviado correctamente. Revisa tu correo electrónico.");
        }).catch(error => {
            showModal("Error", "Error al enviar el mensaje de restablecimiento de contraseña: " + error.message);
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