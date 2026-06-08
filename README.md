# ChatWhat 🤖💬

Chatbot de **demostración para WhatsApp** construido con **Node.js** y **Baileys**.
No usa inteligencia artificial: funciona mediante **flujos predefinidos** y
**menús numerados**, manteniendo el estado de cada conversación en memoria.

---

## ✨ Características

- ✅ Conexión a WhatsApp mediante **Baileys** (escaneo de QR, sin API oficial).
- ✅ **Estado por usuario** gestionado con un `Map` en memoria.
- ✅ Soporta **múltiples conversaciones simultáneas** sin interferencias.
- ✅ Arquitectura **modular** (handlers, services, flows, utils).
- ✅ Configuración mediante **variables de entorno** (`.env`).
- ✅ **Manejo de errores** y reconexión automática.
- ✅ Código **comentado** en español.

---

## 📁 Estructura del proyecto

```
chatwhat/
├── src/
│   ├── handlers/
│   │   └── messageHandler.js      # Procesa mensajes entrantes de Baileys
│   ├── services/
│   │   ├── whatsappService.js     # Conexión, QR y reconexión (Baileys)
│   │   ├── sessionService.js      # Estado por usuario (Map en memoria)
│   │   └── appointmentService.js  # Lógica de negocio de citas
│   ├── flows/
│   │   ├── flowRouter.js          # Máquina de estados (enruta por estado)
│   │   ├── mainMenuFlow.js        # Menú principal
│   │   └── appointmentFlow.js     # Flujo de agendar cita
│   ├── utils/
│   │   ├── config.js              # Carga de variables de entorno
│   │   ├── logger.js              # Logger (Pino)
│   │   ├── messages.js            # Textos del bot
│   │   └── states.js             # Constantes de estados
│   └── index.js                   # Punto de entrada
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🔧 Requisitos previos

- **Node.js 18 o superior** (recomendado 20+).
- Un **teléfono con WhatsApp** para escanear el código QR.

Comprueba tu versión de Node:

```bash
node -v
```

---

## 🚀 Instalación

1. **Clona o copia** este proyecto y entra en la carpeta:

   ```bash
   cd chatwhat
   ```

2. **Instala las dependencias:**

   ```bash
   npm install
   ```

3. **Crea tu archivo de configuración** a partir del ejemplo:

   En Linux / macOS:

   ```bash
   cp .env.example .env
   ```

   En Windows (PowerShell):

   ```powershell
   Copy-Item .env.example .env
   ```

4. (Opcional) Edita el archivo `.env` para ajustar la configuración.

---

## ▶️ Ejecución

Inicia el bot:

```bash
npm start
```

O en modo desarrollo (reinicio automático al guardar cambios, Node 18+):

```bash
npm run dev
```

La **primera vez** aparecerá un **código QR** en la terminal:

1. Abre **WhatsApp** en tu teléfono.
2. Ve a **Ajustes → Dispositivos vinculados → Vincular un dispositivo**.
3. **Escanea el QR** que se muestra en la terminal.

Una vez vinculado, la sesión se guarda en la carpeta `auth_session/`
y no necesitarás volver a escanear el QR (salvo que cierres sesión).

> 💡 Para enviar mensajes al bot, escribe desde **otro número** de WhatsApp
> al número que vinculaste.

---

## 🗺️ Flujo de la conversación

Cuando un usuario escribe **cualquier mensaje** por primera vez, recibe:

```
¡Bienvenido!

Selecciona una opción:

1. Agendar cita
2. Ver servicios
3. Hablar con un asesor
```

### Opción 1 — Agendar cita

```
Selecciona una fecha:

1. Lunes
2. Martes
3. Miércoles
```

Luego:

```
Selecciona un horario:

1. 10:00 AM
2. 11:00 AM
3. 12:00 PM
```

Al elegir un horario:

```
Tu cita ha sido registrada correctamente. Un asesor se pondrá en contacto contigo.
```

### Opción 2 — Ver servicios

```
Nuestros servicios:

1. Desarrollo Web
2. Automatización de WhatsApp
3. Chatbots
```

### Opción 3 — Hablar con un asesor

```
Un asesor se pondrá en contacto contigo en breve.
```

> En cualquier momento el usuario puede escribir **`menu`** (o `inicio`, `hola`)
> para volver al menú principal.

---

## ⚙️ Variables de entorno

| Variable                  | Descripción                                                        | Valor por defecto |
| ------------------------- | ------------------------------------------------------------------ | ----------------- |
| `BOT_NAME`                | Nombre del bot (se usa en logs y al vincular el dispositivo).       | `ChatWhat`        |
| `AUTH_FOLDER`             | Carpeta donde se guarda la sesión de WhatsApp.                      | `auth_session`    |
| `LOG_LEVEL`               | Nivel de log (`trace`/`debug`/`info`/`warn`/`error`/`silent`).      | `info`            |
| `SESSION_TIMEOUT_MINUTES` | Minutos de inactividad tras los que se reinicia una conversación.   | `15`              |
| `MARK_ONLINE`             | Marcar mensajes como leídos y mostrar "escribiendo..." (`true/false`). | `true`        |

---

## 🧠 ¿Cómo se mantiene el estado?

Cada usuario se identifica por su **JID** (ej. `5215555555555@s.whatsapp.net`).
El módulo `sessionService.js` guarda en un `Map`:

```js
jid -> { state, data, updatedAt }
```

- `state`: en qué punto del flujo está el usuario (ver `utils/states.js`).
- `data`: datos temporales (por ejemplo, la fecha elegida para la cita).
- `updatedAt`: última actividad (permite expirar sesiones inactivas).

El `flowRouter.js` actúa como **máquina de estados**: según el `state` del
usuario, delega en el flujo adecuado. Como cada usuario tiene su propia entrada
en el `Map`, se soportan **múltiples conversaciones a la vez**.

> ⚠️ Al ser memoria, los estados se pierden si reinicias el proceso. Para
> producción puedes sustituir el `Map` por Redis o una base de datos sin
> cambiar el resto del código.

---

## 🛠️ Solución de problemas

- **El QR no se escanea / sesión corrupta:** elimina la carpeta `auth_session/`
  y vuelve a ejecutar `npm start`.
- **`Cannot find module ...`:** ejecuta `npm install`.
- **No responde a los mensajes:** asegúrate de escribir desde un número
  distinto al vinculado y revisa los logs de la terminal.

---

## 📄 Licencia

MIT. Proyecto de demostración con fines educativos.
