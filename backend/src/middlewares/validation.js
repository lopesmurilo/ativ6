/**
 * Middlewares Específicos de Rota: Validação de Dados
 *
 * Cada função abaixo representa um elo independente na cadeia (Chain of Responsibility).
 * Se a validação falhar, o middleware INTERROMPE o fluxo enviando uma resposta 400
 * e NÃO chama next(). Se passar, chama next() para o próximo middleware ou Controller.
 */

/**
 * Função auxiliar interna para padronizar respostas de erro de validação (400 Bad Request).
 */
function sendValidationError(res, errorMessage) {
  return res.status(400).json({
    sucesso: false,
    mensagem: 'Erro de validação nos dados enviados.',
    erro: errorMessage
  });
}

/**
 * Valida se o parâmetro :id informado na URL é um número inteiro positivo.
 */
function validateIdParam(req, res, next) {
  const { id } = req.params;

  // Verifica se contém apenas dígitos e se é maior que zero
  if (!/^\d+$/.test(id) || Number(id) <= 0) {
    console.log(`[Validação] Bloqueado: parâmetro "id" inválido ("${id}").`);
    return sendValidationError(res, 'O parâmetro "id" na URL deve ser um número inteiro positivo.');
  }

  // Armazena o ID já convertido para número para facilitar o uso no Controller
  req.parsedId = Number(id);
  console.log(`[Validação] Parâmetro "id" (${req.parsedId}) válido. Chamando next()...`);
  return next();
}

/**
 * Valida se o corpo da requisição foi enviado e contém os campos obrigatórios (name e email).
 */
function validateRequiredFields(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    console.log('[Validação] Bloqueado: corpo da requisição ausente ou inválido.');
    return sendValidationError(res, 'O corpo da requisição deve ser um objeto JSON válido.');
  }

  const requiredFields = ['name', 'email'];
  const missingFields = requiredFields.filter((field) => {
    const value = body[field];
    return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
  });

  if (missingFields.length > 0) {
    console.log(`[Validação] Bloqueado: campos obrigatórios ausentes (${missingFields.join(', ')}).`);
    return sendValidationError(
      res,
      `Os seguintes campos obrigatórios não foram preenchidos: ${missingFields.join(', ')}.`
    );
  }

  console.log('[Validação] Campos obrigatórios presentes. Chamando next()...');
  return next();
}

/**
 * Valida o campo "name": deve ser uma string com tamanho entre 3 e 100 caracteres.
 */
function validateName(req, res, next) {
  const { name } = req.body;

  if (typeof name !== 'string') {
    console.log('[Validação] Bloqueado: o campo "name" não é uma string.');
    return sendValidationError(res, 'O campo "name" deve ser um texto válido.');
  }

  const trimmedName = name.trim();

  if (trimmedName.length < 3 || trimmedName.length > 100) {
    console.log(`[Validação] Bloqueado: nome com tamanho inválido ("${trimmedName}").`);
    return sendValidationError(res, 'O campo "name" deve ter entre 3 e 100 caracteres.');
  }

  // Normaliza o valor para o próximo elo da cadeia
  req.body.name = trimmedName;
  console.log('[Validação] Campo "name" válido. Chamando next()...');
  return next();
}

/**
 * Valida o campo "email": deve ser uma string em formato válido de e-mail.
 */
function validateEmail(req, res, next) {
  const { email } = req.body;

  if (typeof email !== 'string') {
    console.log('[Validação] Bloqueado: o campo "email" não é uma string.');
    return sendValidationError(res, 'O campo "email" deve ser um texto válido.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    console.log(`[Validação] Bloqueado: e-mail em formato inválido ("${email}").`);
    return sendValidationError(res, 'Informe um endereço de e-mail válido (ex.: usuario@email.com).');
  }

  // Normaliza o e-mail para o próximo elo da cadeia (Controller/Service)
  req.body.email = normalizedEmail;
  console.log('[Validação] Campo "email" válido. Chamando next()...');
  return next();
}

module.exports = {
  validateIdParam,
  validateRequiredFields,
  validateName,
  validateEmail
};
