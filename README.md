# Sistema Avanzado de Encriptación de Documentos (SecureLink)

Este proyecto implementa un sistema de encriptación avanzado para garantizar la seguridad de los documentos compartidos. Cada documento enviado a través de la aplicación se encripta de manera singular y se proporciona a los usuarios un enlace de acceso al mismo, acompañado de una clave de desencriptación única. Una vez que el destinatario utilice el enlace e introduzca la clave de desencriptación, dispondrá de un tiempo de visualización limitado del documento. Cuando el tiempo de visualización expire, el documento se volverá inaccesible, añadiendo una capa adicional de seguridad. Si el destinatario desea seguir visualizando el documento, deberá solicitar al propietario un nuevo enlace.

## Despliegue en Producción

El proyecto está desplegado y accesible en el siguiente enlace: [https://securelink-26b218f94b42.herokuapp.com/](https://securelink-26b218f94b42.herokuapp.com/)

## Requisitos

Para ejecutar este proyecto, necesitas tener instalados los siguientes componentes:

- Java 11 o superior
- Maven 3.6.0 o superior
- Git

## Instalación y Configuración

Sigue estos pasos para inicializar y ejecutar el proyecto:

### Clonar el repositorio

```bash
git clone https://github.com/Arekkussu/SolucionTecnica_PFG.git
cd tu_repositorio
```

### Construir el proyecto
Utiliza Maven para construir el proyecto:

```bash
mvn clean install
```

### Ejecutar la aplicación
Una vez construido el proyecto, puedes ejecutar la aplicación con el siguiente comando:

```bash
mvn spring-boot:run
```

### Acceder a la aplicación
La aplicación estará disponible en [http://localhost:8080](http://localhost:8080)

## Uso

- **Subir Documento**: Los usuarios pueden subir documentos a la aplicación, los cuales serán encriptados.
- **Generar Enlace y Clave**: La aplicación generará un enlace y una clave de desencriptación únicos para cada documento.
- **Compartir Enlace y Clave**: El propietario del documento puede compartir el enlace y la clave con el destinatario.
- **Visualizar Documento**: El destinatario puede usar el enlace y la clave para visualizar el documento por un tiempo limitado.
- **Solicitud de Nuevo Enlace**: Si el tiempo de visualización expira, el destinatario puede solicitar al propietario un nuevo enlace.

## Contribuciones
Las contribuciones son bienvenidas. Por favor, envía un pull request o abre un issue para discutir los cambios que deseas realizar.

## Licencia

Este proyecto está licenciado bajo la Licencia MIT. Para más detalles, consulta el archivo [LICENSE](LICENSE).
