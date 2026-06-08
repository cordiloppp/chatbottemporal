'use strict';

/**
 * messageHandler.js
 * ------------------------------------------------------------
 * Recibe los mensajes entrantes desde Baileys, extrae el texto,
 * descarta lo que no debe procesarse (mensajes propios, de grupos,
 * de estado, vacíos...) y delega en el flowRouter para obtener la
 * respuesta. Finalmente envía la respuesta al usuario.
 */

const logger = require('../utils/logger');
const config = require('../utils/config');
const flowRouter = require('../flows/flowRouter');

/**
 * Extrae el texto plano de los distintos tipos de mensaje de WhatsApp.
 * @param {object} message - Objeto `message` de Baileys.
 * @returns {string} Texto del mensaje (vacío si no es de texto).
 */
function extractText(message) {
  if (!message) return '';

  // Mensaje de texto simple.
  if (message.conversation) return message.conversation;

  // Texto extendido (responde a otro, con links, etc.).
  if (message.extendedTextMessage?.text) {
    return message.extendedTextMessage.text;
  }

  // Pie de foto/video usado como texto.
  if (message.imageMessage?.caption) return message.imageMessage.caption;
  if (message.videoMessage?.caption) return message.videoMessage.caption;

  // Respuesta a botones / listas (por si se usan en el futuro).
  if (message.buttonsResponseMessage?.selectedButtonId) {
    return message.buttonsResponseMessage.selectedButtonId;
  }
  if (message.listResponseMessage?.singleSelectReply?.selectedRowId) {
    return message.listResponseMessage.singleSelectReply.selectedRowId;
  }

  return '';
}

/**
 * Procesa un único mensaje entrante.
 * @param {import('@whiskeysockets/baileys').WASocket} sock
 * @param {object} msg - Elemento de `messages.upsert`.
 */
async function handleMessage(sock, msg) {
  try {
    // Ignoramos mensajes sin contenido o sin remitente.
    if (!msg.message || !msg.key?.remoteJid) return;

    // Ignoramos mensajes enviados por nosotros mismos.
    if (msg.key.fromMe) return;

    const jid = msg.key.remoteJid;

    // Ignoramos grupos y mensajes de estado/broadcast.
    if (jid.endsWith('@g.us') || jid === 'status@broadcast') return;

    // Extraemos el texto del mensaje.
    const text = extractText(msg.message);
    if (!text.trim()) return; // No es un mensaje de texto procesable.

    logger.info(`📩 [${jid}] ${text}`);

    // Marcamos como leído / presencia, según configuración.
    if (config.markOnline) {
      try {
        await sock.readMessages([msg.key]);
        await sock.sendPresenceUpdate('composing', jid);
      } catch (err) {
        // No es crítico: solo registramos a nivel debug.
        logger.debug({ err }, 'No se pudo actualizar la presencia');
      }
    }

    // Obtenemos la respuesta según el estado del usuario.
    const reply = flowRouter.route(jid, text);

    // Enviamos la respuesta.
    await sock.sendMessage(jid, { text: reply });
    logger.info(`📤 [${jid}] respuesta enviada`);
  } catch (err) {
    // Capturamos cualquier error para que un mensaje malformado
    // no tumbe todo el bot.
    logger.error({ err }, 'Error al procesar el mensaje');
  }
}

module.exports = { handleMessage, extractText };
