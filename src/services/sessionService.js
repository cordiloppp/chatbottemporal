'use strict';

/**
 * sessionService.js
 * ------------------------------------------------------------
 * Gestiona el ESTADO POR USUARIO en memoria usando un Map.
 *
 * Clave del Map  -> JID del usuario (ej: "5215555555555@s.whatsapp.net")
 * Valor del Map  -> objeto sesión { state, data, updatedAt }
 *
 * Al estar en memoria, permite múltiples conversaciones simultáneas
 * sin interferencias. Cada usuario tiene su propia entrada.
 *
 * NOTA: al ser un Map en memoria, los estados se pierden si el proceso
 * se reinicia. Para una demo esto es suficiente; en producción se
 * podría sustituir por Redis o una base de datos sin cambiar la API.
 */

const STATES = require('../utils/states');
const config = require('../utils/config');
const logger = require('../utils/logger');

// Mapa central: una entrada por usuario.
const sessions = new Map();

// Milisegundos de inactividad tras los que la sesión expira.
const TIMEOUT_MS = config.sessionTimeoutMinutes * 60 * 1000;

/**
 * Devuelve la sesión de un usuario, creándola si no existe
 * o si ha expirado por inactividad.
 * @param {string} jid - Identificador del usuario en WhatsApp.
 * @returns {{ state: string, data: object, updatedAt: number }}
 */
function getSession(jid) {
  const existing = sessions.get(jid);

  // Si existe pero ha expirado, la reiniciamos.
  if (existing && Date.now() - existing.updatedAt > TIMEOUT_MS) {
    logger.info(`Sesión de ${jid} expirada por inactividad. Reiniciando.`);
    sessions.delete(jid);
  }

  if (!sessions.has(jid)) {
    const fresh = {
      state: STATES.MAIN_MENU, // Todo usuario nuevo empieza en el menú
      data: {}, // Datos temporales del flujo (ej: fecha elegida)
      updatedAt: Date.now(),
    };
    sessions.set(jid, fresh);
    logger.debug(`Nueva sesión creada para ${jid}`);
  }

  return sessions.get(jid);
}

/**
 * Actualiza el estado (y opcionalmente datos) de un usuario.
 * @param {string} jid
 * @param {string} state - Uno de los valores de STATES.
 * @param {object} [data] - Datos a fusionar con los existentes.
 */
function setState(jid, state, data = {}) {
  const session = getSession(jid);
  session.state = state;
  session.data = { ...session.data, ...data };
  session.updatedAt = Date.now();
  sessions.set(jid, session);
}

/**
 * Elimina por completo la sesión de un usuario.
 * El siguiente mensaje generará una sesión nueva (menú principal).
 * @param {string} jid
 */
function resetSession(jid) {
  sessions.delete(jid);
  logger.debug(`Sesión reiniciada manualmente para ${jid}`);
}

/**
 * Indica si el usuario ya tiene una sesión activa.
 * @param {string} jid
 * @returns {boolean}
 */
function hasSession(jid) {
  return sessions.has(jid);
}

/**
 * Devuelve el número de conversaciones activas (útil para logs/monitoreo).
 * @returns {number}
 */
function activeCount() {
  return sessions.size;
}

module.exports = {
  getSession,
  setState,
  resetSession,
  hasSession,
  activeCount,
};
