const AppError = require('../utils/AppError');

/**
 * Middleware para rotas não encontradas (404).
 * É executado quando nenhuma rota anterior correspondeu à requisição.
 * Cria um AppError e o encaminha para o errorHandler via next(error).
 */
function notFoundHandler(req, res, next) {
  const error = new AppError(`A rota ${req.method} ${req.originalUrl} não foi encontrada.`, 404);
  next(error);
}

/**
 * Middleware Global de Tratamento de Erros (Error Handler)
 *
 * No Express, um middleware com exatamente 4 parâmetros (err, req, res, next)
 * é reconhecido automaticamente como o manipulador global de erros.
 * Ele captura erros enviados por next(err) ou erros no parsing do JSON.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const isProduction = process.env.NODE_ENV === 'production';

  // Trata erro de sintaxe quando o cliente envia um JSON malformado no body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('[ErrorHandler] JSON malformado recebido na requisição.');
    return res.status(400).json({
      sucesso: false,
      mensagem: 'Ocorreu um erro na aplicação.',
      erro: 'O JSON enviado no corpo da requisição está malformado.'
    });
  }

  const statusCode = err.statusCode || 500;
  const isOperational = err instanceof AppError || err.isOperational === true;

  // Registra detalhes técnicos apenas no terminal do servidor
  console.error(`[ErrorHandler] Status ${statusCode} | Erro: ${err.message}`);
  if (!isProduction && !isOperational && err.stack) {
    console.error(err.stack);
  }

  // Em produção, erros internos inesperados (500) não devem expor detalhes técnicos ao cliente
  const errorDescription =
    isProduction && !isOperational
      ? 'Erro interno no servidor. Tente novamente mais tarde.'
      : err.message || 'Erro interno inesperado.';

  return res.status(statusCode).json({
    sucesso: false,
    mensagem: 'Ocorreu um erro na aplicação.',
    erro: errorDescription
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
