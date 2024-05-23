import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";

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


window.onload = function() {
    var urlParams = new URLSearchParams(window.location.search);
    var error = urlParams.get('error');
    if (error) {
        showModal('Autenticación Requerida', decodeURIComponent(error));
    }
};

document.getElementById('loginForm').addEventListener('submit', function(event) {
    event.preventDefault();
    let email = document.getElementById('floatingInput').value;
    let password = document.getElementById('floatingPassword').value;

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            userCredential.user.getIdToken().then((token) => {
                // Configurar cookie
                const expirationDate = new Date(new Date().getTime() + 3600 * 1000); // Expira en 1 hora
                document.cookie = `authToken=${token};expires=${expirationDate.toUTCString()};path=/;secure;SameSite=Strict`;

                // Redirigir a Inicio
                window.location.href = "/Inicio";
            });
        })
        .catch((error) => {
            let message = "Ha ocurrido un error. Por favor intenta de nuevo.";
            switch (error.code) {
                case 'auth/invalid-credential':
                    message = "Credenciales Incorrectas. Por favor, intenta de nuevo.";
                    break;
                case 'auth/operation-not-allowed':
                    message = "Operación no permitida. Por favor, contacta con el soporte.";
                    break;
            }
            showModal('Error de Inicio de Sesión', message);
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


