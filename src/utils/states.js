'use strict';

/**
 * states.js
 * ------------------------------------------------------------
 * Enumeración de los posibles estados de una conversación.
 * Cada usuario avanza por estos estados según sus respuestas.
 * Usar constantes evita errores de tipeo en strings sueltos.
 */

const STATES = Object.freeze({
  MAIN_MENU: 'MAIN_MENU', // Mostrando el menú principal
  APPOINTMENT_DATE: 'APPOINTMENT_DATE', // Eligiendo fecha de la cita
  APPOINTMENT_TIME: 'APPOINTMENT_TIME', // Eligiendo horario de la cita
  DONE: 'DONE', // Flujo finalizado (se reiniciará al siguiente mensaje)
});

module.exports = STATES;
