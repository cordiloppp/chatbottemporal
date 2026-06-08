'use strict';

/**
 * index.js
 * ------------------------------------------------------------
 * Punto de entrada de la aplicación. Arranca la conexión con
 * WhatsApp y gestiona el cierre ordenado del proceso.
 */

const config = require('./utils/config');
const logger = require('./utils/logger');
const { startWhatsApp } = require('./services/whatsappService');

/**
 * Arranca el bot y captura cualquier error fatal de inicialización.
 */
async function main() {
  logger.info(`🚀 Iniciando ${config.botName}...`);

  try {
    await startWhatsApp();
  } catch (err) {
    logger.error({ err }, 'Error fatal al iniciar el bot');
    process.exit(1);
  }
}

// --- Manejo de errores globales ---
// Evita que el proceso muera silenciosamente ante errores no capturados.
process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Promesa rechazada sin manejar');
});

process.on('uncaughtException', (err) => {
  logger.error({ err }, 'Excepción no capturada');
});

// --- Cierre ordenado (Ctrl+C / kill) ---
process.on('SIGINT', () => {
  logger.info('Cerrando aplicación (SIGINT)...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Cerrando aplicación (SIGTERM)...');
  process.exit(0);
});

main();
