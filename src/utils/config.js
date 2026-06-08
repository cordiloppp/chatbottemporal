'use strict';

/**
 * config.js
 * ------------------------------------------------------------
 * Carga y centraliza las variables de entorno definidas en `.env`.
 * De esta forma el resto de la aplicación nunca lee `process.env`
 * directamente, sino que consume un único objeto de configuración
 * ya validado y con valores por defecto.
 */

require('dotenv').config();

/**
 * Convierte un string de entorno a booleano de forma segura.
 * @param {string|undefined} value
 * @param {boolean} fallback
 * @returns {boolean}
 */
function toBool(value, fallback = false) {
  if (value === undefined) return fallback;
  return String(value).toLowerCase() === 'true';
}

/**
 * Convierte un string de entorno a número entero de forma segura.
 * @param {string|undefined} value
 * @param {number} fallback
 * @returns {number}
 */
function toInt(value, fallback) {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

// Objeto de configuración inmutable usado en toda la app.
const config = Object.freeze({
  botName: process.env.BOT_NAME || 'ChatWhat',
  authFolder: process.env.AUTH_FOLDER || 'auth_session',
  logLevel: process.env.LOG_LEVEL || 'info',
  sessionTimeoutMinutes: toInt(process.env.SESSION_TIMEOUT_MINUTES, 15),
  markOnline: toBool(process.env.MARK_ONLINE, true),
});

module.exports = config;
