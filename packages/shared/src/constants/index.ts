export const RELATIONSHIP_TYPES = {
  AYAH: 'ayah',
  IBU: 'ibu',
  ANAK: 'anak',
  MERTUA: 'mertua',
  SAUDARA: 'saudara',
} as const;

export const BLOOD_TYPES = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
] as const;

export const ERROR_CODES = {
  // Auth errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_TOKEN: 'INVALID_TOKEN',
  INVALID_TELEGRAM_DATA: 'INVALID_TELEGRAM_DATA',

  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // Resource errors
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  CONFLICT: 'CONFLICT',

  // Family card specific errors
  NO_TELEGRAM_MEMBER: 'NO_TELEGRAM_MEMBER',
  LAST_TELEGRAM_MEMBER: 'LAST_TELEGRAM_MEMBER',

  // Server errors
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
} as const;
