'use strict';

/**
 * appointmentService.js
 * ------------------------------------------------------------
 * Lógica de negocio relacionada con las citas. En esta demo solo
 * registramos la cita en memoria y la mostramos por log, pero este
 * es el punto donde, en un proyecto real, guardarías la cita en una
 * base de datos, llamarías a una API de calendario, etc.
 */

const logger = require('../utils/logger');

// Mapas de opción numérica -> valor legible.
const DATES = Object.freeze({
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
});

const TIMES = Object.freeze({
  1: '10:00 AM',
  2: '11:00 AM',
  3: '12:00 PM',
});

/**
 * Traduce el número de opción a un día válido.
 * @param {string} option - Texto que envió el usuario ("1", "2"...).
 * @returns {string|null} Día legible o null si la opción no existe.
 */
function resolveDate(option) {
  return DATES[option] || null;
}

/**
 * Traduce el número de opción a un horario válido.
 * @param {string} option
 * @returns {string|null} Horario legible o null si no existe.
 */
function resolveTime(option) {
  return TIMES[option] || null;
}

/**
 * "Registra" la cita. Aquí es donde conectarías tu persistencia real.
 * @param {string} jid - Usuario que agenda.
 * @param {{ date: string, time: string }} details
 * @returns {boolean} true si se registró correctamente.
 */
function registerAppointment(jid, details) {
  try {
    // Simulación de guardado. En producción: DB / API externa.
    logger.info(
      `📅 Cita registrada -> usuario: ${jid} | ${details.date} a las ${details.time}`
    );
    return true;
  } catch (err) {
    logger.error({ err }, 'Error al registrar la cita');
    return false;
  }
}

module.exports = {
  resolveDate,
  resolveTime,
  registerAppointment,
};
