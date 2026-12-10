/**
 * Classe de erro personalizada para erros operacionais da aplicação.
 * Permite definir um código HTTP específico (ex.: 400, 404, 409)
 * que será lido pelo middleware global de tratamento de erros.
 */
class AppError extends Error {
  /**
   * @param {string} message - Mensagem descritiva do erro.
   * @param {number} [statusCode=500] - Código de status HTTP apropriado.
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    // Indica que é um erro esperado/tratável pela regra de negócio
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
