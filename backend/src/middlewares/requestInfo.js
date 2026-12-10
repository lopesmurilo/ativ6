const crypto = require('crypto');

/**
 * Middleware Global 2: Informações da Requisição (Request Info)
 *
 * Responsabilidade:
 *  - Coletar metadados úteis da requisição (ID único, IP, User-Agent, protocolo, host e horário).
 *  - Anexar esses dados em `req.requestInfo` para que os próximos middlewares e controllers
 *    possam utilizá-los sem precisar extraí-los novamente.
 *  - Adicionar o cabeçalho X-Request-Id na resposta e chamar next().
 */
function requestInfo(req, res, next) {
  const requestId = crypto.randomUUID();

  req.requestInfo = {
    requestId,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.socket.remoteAddress || 'desconhecido',
    userAgent: req.get('User-Agent') || 'Não informado',
    protocol: req.protocol,
    host: req.get('host'),
    timestamp: new Date().toISOString()
  };

  // Disponibiliza o identificador da requisição também nos headers da resposta
  res.setHeader('X-Request-Id', requestId);

  console.log(
    `[2. RequestInfo] Dados preparados | ID: ${requestId} | IP: ${req.requestInfo.ip} | Agent: ${req.requestInfo.userAgent}`
  );

  // Continua a cadeia para os middlewares específicos de rota ou controller
  next();
}

module.exports = requestInfo;
