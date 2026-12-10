const express = require('express');
const logger = require('./middlewares/logger');
const requestInfo = require('./middlewares/requestInfo');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const userRoutes = require('./routes/userRoutes');

const app = express();

/**
 * ============================================================================
 * 1. MIDDLEWARES GLOBAIS (Executados em todas as requisições, na ordem abaixo)
 * ============================================================================
 */

// Middleware global de log de acesso (método, URL, data/hora e status)
app.use(logger);

// Middleware global que coleta informações da requisição e prepara req.requestInfo
app.use(requestInfo);

// Faz o parse de corpos JSON enviados nas requisições (req.body)
app.use(express.json());

/**
 * ============================================================================
 * 2. ROTAS DA APLICAÇÃO
 * ============================================================================
 */

// Rota inicial para verificar status da API e visualizar os dados preparados por req.requestInfo
app.get('/', (req, res) => {
  res.status(200).json({
    sucesso: true,
    mensagem: 'API Node.js + Express (Chain of Responsibility com Middlewares) está funcionando!',
    informacoesDaRequisicao: req.requestInfo
  });
});

// Rota didática para demonstrar um erro inesperado sendo capturado pelo Error Handler global
app.get('/test-error', (req, res, next) => {
  const simulatedError = new Error('Erro interno simulado para testar o Error Handler global.');
  next(simulatedError);
});

// Rotas do recurso /users (com middlewares específicos de validação)
app.use('/users', userRoutes);

/**
 * ============================================================================
 * 3. TRATAMENTO DE ROTAS INEXISTENTES (404) E MANIPULADOR GLOBAL DE ERROS
 * ============================================================================
 */

// Se nenhuma rota acima respondeu, encaminha um erro 404 para o errorHandler
app.use(notFoundHandler);

// Deve ser sempre o ÚLTIMO middleware registrado na aplicação
app.use(errorHandler);

module.exports = app;
