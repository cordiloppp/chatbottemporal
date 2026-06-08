'use strict';

/**
 * messages.js
 * ------------------------------------------------------------
 * Textos estáticos del chatbot centralizados en un solo lugar.
 * Mantener los mensajes aquí facilita editarlos o traducirlos
 * sin tener que tocar la lógica de los flujos.
 */

const messages = {
  // Menú principal (estado: MAIN_MENU)
  welcome:
    '¡Bienvenido!\n\n' +
    'Selecciona una opción:\n\n' +
    '1. Agendar cita\n' +
    '2. Ver servicios\n' +
    '3. Hablar con un asesor',

  // Flujo de cita: selección de fecha (estado: APPOINTMENT_DATE)
  selectDate:
    'Selecciona una fecha:\n\n' +
    '1. Lunes\n' +
    '2. Martes\n' +
    '3. Miércoles',

  // Flujo de cita: selección de horario (estado: APPOINTMENT_TIME)
  selectTime:
    'Selecciona un horario:\n\n' +
    '1. 10:00 AM\n' +
    '2. 11:00 AM\n' +
    '3. 12:00 PM',

  // Confirmación final de la cita
  appointmentConfirmed:
    'Tu cita ha sido registrada correctamente. ' +
    'Un asesor se pondrá en contacto contigo.',

  // Listado de servicios (opción 2)
  services:
    'Nuestros servicios:\n\n' +
    '1. Desarrollo Web\n' +
    '2. Automatización de WhatsApp\n' +
    '3. Chatbots',

  // Hablar con un asesor (opción 3)
  advisor: 'Un asesor se pondrá en contacto contigo en breve.',

  // Mensaje cuando la opción introducida no es válida
  invalidOption:
    'Opción no válida. Por favor, responde con el número de una de las ' +
    'opciones mostradas.',

  // Pie opcional para volver al menú
  backHint: '\n\nEscribe "menu" en cualquier momento para volver al inicio.',
};

module.exports = messages;
