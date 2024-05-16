import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.11.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyBBXk_Onn8UF3oltWglNEg1fhBQnQDALF8",
    authDomain: "link-31534.firebaseapp.com",
    projectId: "link-31534",
    storageBucket: "link-31534.appspot.com",
    messagingSenderId: "990443432675",
    appId: "1:990443432675:web:548873d6c18253fbb9b3d6",
    measurementId: "G-JLWR3M2N21"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.addEventListener('DOMContentLoaded', function () {
    const registerForm = document.querySelector('form');
    registerForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = document.getElementById('floatingName').value;
        const email = document.getElementById('floatingInput').value;
        const password = document.getElementById('floatingPassword').value;
        const repeatPassword = document.getElementById('floatingRepeatPassword').value;

        if (!name || !email || !password || !repeatPassword) {
            showModal('Error', 'Por favor, completa todos los campos.');
            return;
        }

        if (!isValidEmail(email)) {
            showModal('Error', 'Por favor, introduce un correo electrónico válido.');
            return;
        }

        if (password !== repeatPassword) {
            showModal('Error', 'Las contraseñas no coinciden.');
            return;
        }

        if (!isStrongPassword(password)) {
            showModal('Error', 'La contraseña debe tener al menos 6 caracteres, incluir una mayúscula, un número (1-9) y un símbolo (!@#$%^&*).');
            return;
        }

        createUserWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                showModal('Registro exitoso', 'Usuario registrado correctamente. Redireccionando a la página de inicio de sesión...');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 3000);
            })
            .catch((error) => {
                let message = "Ha ocurrido un error. Por favor intenta de nuevo.";
                switch (error.code) {
                    case 'auth/email-already-in-use':
                        message = "Este correo electrónico ya está en uso. Por favor, intenta con otro.";
                        break;
                    case 'auth/invalid-email':
                        message = "El correo electrónico no es válido.";
                        break;
                    case 'auth/operation-not-allowed':
                        message = "Operación no permitida. Por favor, contacta con el soporte.";
                        break;
                    case 'auth/weak-password':
                        message = "La contraseña es demasiado débil. Por favor, elige una contraseña más fuerte.";
                        break;
                }
                showModal('Error de Registro', message);
            });
    });
});

function isValidEmail(email) {
    const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    return regex.test(email);
}

function isStrongPassword(password) {
    const regex = new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{6,})");
    return regex.test(password);
}

function showModal(title, message) {
    var modalTitle = document.getElementById("modalLabel");
    var modalMessage = document.getElementById("modalMessage");
    var modalButton = document.getElementById("modalButton");

    modalTitle.innerText = title;
    modalMessage.innerText = message;

    $('#messageModal').modal('show');

    modalButton.onclick = function () {
        $('#messageModal').modal('hide');
    };
}
