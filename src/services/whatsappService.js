'use strict';

/**
 * whatsappService.js
 * ------------------------------------------------------------
 * Encapsula la conexión con WhatsApp mediante Baileys:
 *   - Autenticación persistente en disco (multi-file auth state).
 *   - Generación del código QR para vincular el dispositivo.
 *   - Reconexión automática cuando se cae la conexión.
 *   - Registro del handler de mensajes entrantes.
 */

const path = require('path');
const qrcode = require('qrcode-terminal');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys');

const config = require('./../utils/config');
const logger = require('../utils/logger');
const { handleMessage } = require('../handlers/messageHandler');

/**
 * Inicia el socket de WhatsApp y configura todos los listeners.
 * Si la conexión se cierra de forma recuperable, se vuelve a llamar
 * a sí misma para reconectar.
 * @returns {Promise<import('@whiskeysockets/baileys').WASocket>}
 */
async function startWhatsApp() {
  // Carpeta donde se guardan las credenciales de la sesión.
  const authPath = path.resolve(process.cwd(), config.authFolder);
  const { state, saveCreds } = await useMultiFileAuthState(authPath);

  // Obtenemos la última versión soportada del protocolo de WhatsApp.
  const { version } = await fetchLatestBaileysVersion();

  // Creamos el socket. Pasamos un logger "silencioso" a Baileys para
  // no saturar la consola (nuestros logs ya cubren lo importante).
  const sock = makeWASocket({
    version,
    auth: state,
    logger: logger.child({ module: 'baileys' }),
    printQRInTerminal: false, // Lo gestionamos manualmente abajo.
    markOnlineOnConnect: config.markOnline,
    browser: [config.botName, 'Chrome', '1.0.0'],

    // --- Ajustes de robustez de la conexión ---
    // Sin timeout en las "init queries": evita los errores 408
    // "Timed Out" en fetchProps al iniciar (son consultas no críticas
    // que en conexiones lentas expiran y ensucian los logs).
    defaultQueryTimeoutMs: undefined,
    // Margen más amplio para establecer la conexión inicial.
    connectTimeoutMs: 60_000,
    // Ping periódico para mantener viva la sesión.
    keepAliveIntervalMs: 15_000,
    // Pequeña espera antes de reintentar una petición fallida.
    retryRequestDelayMs: 2_000,
  });

  // --- Persistencia de credenciales ---
  // Cada vez que cambian las credenciales, las guardamos en disco.
  sock.ev.on('creds.update', saveCreds);

  // --- Gestión del estado de la conexión ---
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    // Mostramos el QR en la terminal para vincular el teléfono.
    if (qr) {
      logger.info('Escanea este código QR con WhatsApp para vincular:');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      logger.info(`✅ ${config.botName} conectado a WhatsApp.`);
    }

    if (connection === 'close') {
      // Determinamos si debemos reconectar según el motivo del cierre.
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;

      if (loggedOut) {
        logger.warn(
          'Sesión cerrada (logout). Elimina la carpeta de autenticación ' +
            'y vuelve a escanear el QR.'
        );
      } else {
        logger.warn(
          `Conexión cerrada (código ${statusCode ?? 'desconocido'}). ` +
            'Reintentando en 3 s...'
        );
        // Reconexión automática con una pequeña espera para no
        // entrar en un bucle de reintentos demasiado agresivo.
        setTimeout(() => {
          startWhatsApp().catch((err) =>
            logger.error({ err }, 'Fallo al reconectar')
          );
        }, 3_000);
      }
    }
  });

  // --- Mensajes entrantes ---
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    // Solo nos interesan los mensajes nuevos (notify).
    if (type !== 'notify') return;

    for (const msg of messages) {
      await handleMessage(sock, msg);
    }
  });

  return sock;
}

module.exports = { startWhatsApp };
