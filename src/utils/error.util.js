// 📁 src/utils/error.util.js
// 🔒 Einheitliche Fehlerobjekte & Klassen nach Kanian Standard

class AppError extends Error {
  constructor(code, message, status = 500, context = {}) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.status = status;
    this.context = context;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace?.(this, this.constructor);
  }
}

// 💬 Spezifische Fehlerarten (HTTP-konform)
class ValidationError extends AppError {
  constructor(details) {
    super('VALIDATION_ERROR', 'Eingabedaten ungültig.', 400, { details });
  }
}

class NotFoundError extends AppError {
  constructor(entity, id) {
    super('NOT_FOUND', `${entity} mit ID ${id} nicht gefunden.`, 404, { entity, id });
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Zugriff verweigert.') {
    super('FORBIDDEN', message, 403);
  }
}

class DatabaseError extends AppError {
  constructor(err) {
    super('DB_ERROR', 'Datenbankfehler.', 500, { error: err.message });
  }
}

class TenantError extends AppError {
  constructor() {
    super('TENANT_MISSING', 'Kein gültiger Tenant erkannt.', 400);
  }
}

class UnknownError extends AppError {
  constructor(err) {
    super('UNKNOWN_ERROR', 'Ein unerwarteter Fehler ist aufgetreten.', 500, { error: err.message });
  }
}

module.exports = {
  AppError,
  ValidationError,
  NotFoundError,
  ForbiddenError,
  DatabaseError,
  TenantError,
  UnknownError
};
