import pino from 'pino';

export const logger = pino({ base: { service: 'campus-booking' }, timestamp: pino.stdTimeFunctions.isoTime });
