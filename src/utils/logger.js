'use strict';

/**
 * logger.js
 * ------------------------------------------------------------
 * Logger basado en Pino. Se exporta una única instancia para
 * reutilizarla en toda la aplicación (Baileys también la usa).
 */

const pino = require('pino');
const config = require('./config');

// Logger con salida legible en consola gracias a pino-pretty
// (pino-pretty viene incluido como transport opcional; si no está
//  instalado, Pino imprime JSON plano sin romper la app).
let logger;

try {
  logger = pino({
    level: config.logLevel,
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:HH:MM:ss',
        ignore: 'pid,hostname',
      },
    },
  });
} catch (err) {
  // Fallback: si pino-pretty no está disponible, usamos Pino estándar.
  logger = pino({ level: config.logLevel });
}

module.exports = logger;
