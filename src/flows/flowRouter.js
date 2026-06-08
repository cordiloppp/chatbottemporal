'use strict';

/**
 * flowRouter.js
 * ------------------------------------------------------------
 * Punto central de decisión. Recibe el mensaje del usuario y, según
 * el ESTADO actual de su sesión, delega en el flujo correspondiente.
 *
 * Esta es la "máquina de estados" del chatbot.
 */

const STATES = require('../utils/states');
const messages = require('../utils/messages');
const sessionService = require('../services/sessionService');
const mainMenuFlow = require('./mainMenuFlow');
const appointmentFlow = require('./appointmentFlow');

// Palabras clave que reinician la conversación al menú principal.
const RESET_KEYWORDS = ['menu', 'menú', 'inicio', 'hola', 'start'];

/**
 * Resuelve la respuesta del bot para un mensaje entrante.
 * @param {string} jid - Identificador del usuario.
 * @param {string} rawText - Texto original recibido.
 * @returns {string} Respuesta a enviar al usuario.
 */
function route(jid, rawText) {
  // Normalizamos: sin espacios sobrantes y en minúsculas para comparar.
  const text = (rawText || '').trim();
  const normalized = text.toLowerCase();

  // Atajo global: el usuario puede volver al menú cuando quiera.
  if (RESET_KEYWORDS.includes(normalized)) {
    sessionService.resetSession(jid);
    sessionService.setState(jid, STATES.MAIN_MENU);
    return messages.welcome;
  }

  // Obtenemos (o creamos) la sesión del usuario.
  const session = sessionService.getSession(jid);

  switch (session.state) {
    case STATES.MAIN_MENU:
      return mainMenuFlow.handle(jid, text);

    case STATES.APPOINTMENT_DATE:
      return appointmentFlow.handleDate(jid, text);

    case STATES.APPOINTMENT_TIME:
      return appointmentFlow.handleTime(jid, text);

    case STATES.DONE:
      // El flujo anterior terminó: reiniciamos y mostramos el menú.
      sessionService.setState(jid, STATES.MAIN_MENU);
      return messages.welcome;

    default:
      // Estado desconocido (no debería ocurrir): volvemos al menú.
      sessionService.setState(jid, STATES.MAIN_MENU);
      return messages.welcome;
  }
}

module.exports = { route };
