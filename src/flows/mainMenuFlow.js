'use strict';

/**
 * mainMenuFlow.js
 * ------------------------------------------------------------
 * Maneja el menú principal (estado MAIN_MENU).
 * Según la opción elegida, transiciona al flujo correspondiente.
 */

const STATES = require('../utils/states');
const messages = require('../utils/messages');
const sessionService = require('../services/sessionService');

/**
 * Procesa la respuesta del usuario cuando está en el menú principal.
 * @param {string} jid - Identificador del usuario.
 * @param {string} text - Texto normalizado que envió el usuario.
 * @returns {string} Respuesta a enviar.
 */
function handle(jid, text) {
  switch (text) {
    case '1':
      // Opción "Agendar cita" -> pasamos a elegir fecha.
      sessionService.setState(jid, STATES.APPOINTMENT_DATE);
      return messages.selectDate;

    case '2':
      // Opción "Ver servicios" -> es un mensaje informativo final.
      sessionService.setState(jid, STATES.DONE);
      return messages.services;

    case '3':
      // Opción "Hablar con un asesor".
      sessionService.setState(jid, STATES.DONE);
      return messages.advisor;

    default:
      // Cualquier otra cosa: opción no válida, repetimos el menú.
      return `${messages.invalidOption}\n\n${messages.welcome}`;
  }
}

module.exports = { handle };
