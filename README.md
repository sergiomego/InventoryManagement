# SM Importaciones — App local

Esta es tu app de inventario, lista para correr en tu computadora sin depender de Claude.ai.

## Requisitos

- Tener instalado **Node.js** (versión 18 o superior). Si no lo tienes, descárgalo de https://nodejs.org (elige la versión "LTS") e instálalo como cualquier programa.

## Cómo correrla la primera vez

1. Descomprime esta carpeta en tu computadora.
2. Abre una terminal (en Windows: "Símbolo del sistema" o "PowerShell"; en Mac: "Terminal") dentro de esta carpeta.
   - Tip: en Windows, dentro de la carpeta puedes escribir `cmd` en la barra de direcciones del explorador de archivos y presionar Enter.
3. Instala las dependencias (solo la primera vez, o cuando descargues una versión nueva):
   ```
   npm install
   ```
4. Inicia la app:
   ```
   npm run dev
   ```
5. Se abrirá sola en tu navegador en `http://localhost:5173`. Si no se abre sola, copia esa dirección y pégala en el navegador.

Mientras la terminal esté abierta y corriendo, la app funciona. Para apagarla, cierra la terminal o presiona `Ctrl + C` dentro de ella.

## Usuario y contraseña

- Usuario: `smep23`
- Contraseña: `mep#123`

## ¿Dónde se guardan los datos?

Los datos (productos, ventas, gastos, usuarios) se guardan en el **almacenamiento local del navegador** (localStorage) de esta computadora. Esto significa:

- Los datos **no se comparten** automáticamente con otra computadora ni con otro navegador.
- Si usas la app siempre desde el mismo navegador en esta misma máquina, los datos persisten aunque cierres y vuelvas a abrir.
- Si borras el historial/datos de navegación de ese navegador ("cookies y datos de sitios"), **perderás la información**. Te recomendamos hacer respaldos periódicos (puedo ayudarte a agregar un botón de exportar/importar datos si lo necesitas).

## Dejarla corriendo de forma más permanente (opcional)

Si más adelante quieres que la app quede siempre disponible en esa computadora (por ejemplo como un ícono de escritorio, sin abrir la terminal cada vez), o que varios dispositivos en la misma red local puedan verla, dímelo y lo configuramos.

## Compilar una versión optimizada (opcional)

Si quieres generar una versión "de producción" más rápida:

```
npm run build
npm run preview
```

Esto genera una carpeta `dist/` con los archivos finales, y `npm run preview` te deja probarla localmente.
