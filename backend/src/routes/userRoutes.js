const express = require('express');
const userController = require('../controllers/userController');
const {
  validateIdParam,
  validateRequiredFields,
  validateName,
  validateEmail
} = require('../middlewares/validation');

const router = express.Router();

/**
 * Definição das rotas de usuários com encadeamento de middlewares específicos.
 *
 * Observe o padrão Chain of Responsibility na prática:
 * Cada função passada antes do Controller é um elo de validação.
 * Somente se todos chamarem next() a requisição alcança o Controller.
 */

// GET /users -> lista todos os usuários (sem validações extras de entrada)
router.get('/', userController.getAllUsers);

// GET /users/:id -> valida parâmetro :id -> controller
router.get('/:id', validateIdParam, userController.getUserById);

// POST /users -> valida campos obrigatórios -> valida nome -> valida email -> controller
router.post(
  '/',
  validateRequiredFields,
  validateName,
  validateEmail,
  userController.createUser
);

// PUT /users/:id -> valida :id -> campos obrigatórios -> nome -> email -> controller
router.put(
  '/:id',
  validateIdParam,
  validateRequiredFields,
  validateName,
  validateEmail,
  userController.updateUser
);

// DELETE /users/:id -> valida parâmetro :id -> controller
router.delete('/:id', validateIdParam, userController.deleteUser);

module.exports = router;
