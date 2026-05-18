========================================================================
DOJOMANAGER v1.0.0 - SISTEMA DE GESTIÓN LOCAL PARA CLUBES DE ARTES MARCIALES
========================================================================

DojoManager es una aplicación de escritorio nativa diseñada y desarrollada
específicamente para la digitalización y optimización de los procesos 
administrativos del Club Deportivo Oaki (José Antonio Cordero). 

El sistema sigue una arquitectura "offline-first", garantizando que toda la
información se procese y almacene localmente en el equipo del club, 
asegurando el cumplimiento estricto del RGPD para datos sensibles de menores.

------------------------------------------------------------------------
1. STACK TECNOLÓGICO INDISPENSABLE
------------------------------------------------------------------------
* Entorno y Core: Electron (Ejecución nativa de escritorio), Vite (Build tool rápido)
* Frontend: React (Interfaz declarativa), Tailwind CSS (Maquetación ágil)
* Persistencia: SQLite mediante la librería de alto rendimiento 'better-sqlite3'
* Comunicación Segura: IPC (Inter-Process Communication) con ContextBridge
* Librerías de Apoyo: jsPDF & jspdf-autotable (Informes), React Hot Toast (Avisos)

------------------------------------------------------------------------
2. ARQUITECTURA DEL CÓDIGO FUENTE
------------------------------------------------------------------------
El proyecto se organiza bajo un modelo estricto de separación de procesos:

/
├── package.json          - Configuración de dependencias y scripts de ejecución
├── vite.config.js        - Configuración del empaquetador Vite
├── src/
│   ├── main/             - PROCESO PRINCIPAL (Node.js + Conexión nativa a SQLite)
│   │   └── database.js   - Inicialización de tablas y consultas SQL síncronas
│   ├── preload/          - PROCESO PRELOAD (Puente IPC seguro y ContextBridge)
│   └── renderer/         - PROCESO RENDERER (Frontend React, Componentes y Vistas)
│       ├── components/   - Elementos UI reutilizables (Botones, Modales, Tablas)
│       ├── views/        - Pantallas (Dashboard, Karatecas, Asistencia, Pagos)
│       └── main.jsx      - Punto de entrada e inicialización de la interfaz React
└── oaki_club.db          - Archivo de base de datos relacional (Auto-generado al iniciar)

------------------------------------------------------------------------
3. REQUISITOS PREVIOS E INSTALACIÓN
------------------------------------------------------------------------
Para ejecutar o compilar este código fuente, es necesario contar con:
* Node.js (Versión 18.x o superior recomendado)
* npm (Gestor de paquetes integrado en Node.js)

Pasos para el despliegue local:
1. Extraer los archivos del código en un directorio de trabajo limpio.
2. Abrir una terminal de comandos en la raíz del proyecto.
3. Ejecutar el siguiente comando para instalar las dependencias nativas:
   > npm install

------------------------------------------------------------------------
4. SCRIPTS DE EJECUCIÓN DISPONIBLES
------------------------------------------------------------------------
En la terminal del proyecto, se pueden lanzar los siguientes comandos:

* Iniciar en Modo Desarrollo:
  > npm run dev
  (Lanza la ventana de Electron de forma nativa con recarga en caliente de React)

* Compilar e Inspeccionar Frontend:
  > npm run build
  (Prepara y compila el código de producción de React dentro de la carpeta dist)

* Generar Instalador Executable (.EXE) para Windows:
  > npm run build:win
  (Utiliza electron-builder para empaquetar el código fuente y las dependencias 
   nativas en un instalador único ejecutable standalone dentro de /dist_installers)

------------------------------------------------------------------------
5. AUTORÍA Y CONTROL DE VERSIONES
------------------------------------------------------------------------
* Proyecto: Final de Curso - Proyecto Intermodular DAM
* Alumno: Antonio Rivas Díaz
* Centro: IES San José (Cortegana)
* Repositorio Git Oficial: [Insertar URL del repositorio de GitHub del alumno]

Nota para el tribunal: El progreso de desarrollo, la resolución de los bloqueos 
de seguridad IPC y el diseño incremental de los componentes interactivos pueden 
verificarse detalladamente revisando el historial de commits en la rama 'main'.
========================================================================