'use strict';

/**
 * appointmentFlow.js
 * ------------------------------------------------------------
 * Maneja el flujo de agendamiento de cita, que abarca dos estados:
 *   - APPOINTMENT_DATE: el usuario elige el día.
 *   - APPOINTMENT_TIME: el usuario elige el horario y se confirma.
 */

const STATES = require('../utils/states');
const messages = require('../utils/messages');
const sessionService = require('../services/sessionService');
const appointmentService = require('../services/appointmentService');

/**
 * Paso 1: el usuario ha elegido una fecha.
 * @param {string} jid
 * @param {string} text
 * @returns {string}
 */
function handleDate(jid, text) {
  const date = appointmentService.resolveDate(text);

  if (!date) {
    // Opción inválida: repetimos las fechas disponibles.
    return `${messages.invalidOption}\n\n${messages.selectDate}`;
  }

  // Guardamos la fecha elegida y avanzamos a elegir el horario.
  sessionService.setState(jid, STATES.APPOINTMENT_TIME, { date });
  return messages.selectTime;
}

/**
 * Paso 2: el usuario ha elegido un horario. Confirmamos la cita.
 * @param {string} jid
 * @param {string} text
 * @returns {string}
 */
function handleTime(jid, text) {
  const time = appointmentService.resolveTime(text);

  if (!time) {
    // Opción inválida: repetimos los horarios disponibles.
    return `${messages.invalidOption}\n\n${messages.selectTime}`;
  }

  // Recuperamos la fecha guardada en el paso anterior.
  const { data } = sessionService.getSession(jid);

  // Registramos la cita mediante el servicio de negocio.
  const ok = appointmentService.registerAppointment(jid, {
    date: data.date,
    time,
  });

  // Cerramos el flujo: el siguiente mensaje volverá al menú principal.
  sessionService.setState(jid, STATES.DONE);

  if (!ok) {
    return 'Ocurrió un error al registrar tu cita. Inténtalo de nuevo más tarde.';
  }

  return messages.appointmentConfirmed;
}

module.exports = { handleDate, handleTime };
