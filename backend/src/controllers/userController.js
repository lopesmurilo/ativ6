const userService = require('../services/userService');

/**
 * Camada de Controle (Controller): Orquestração de Requisição e Resposta
 *
 * Quando a requisição chega aqui, já passou pelos middlewares globais
 * (logger e requestInfo) e pelos middlewares específicos de validação da rota.
 * Caso ocorra algum erro no Service, o Controller o repassa via next(error)
 * para que o Error Handler global trate adequadamente.
 */

/**
 * GET /users - Lista todos os usuários.
 */
function getAllUsers(req, res, next) {
  try {
    console.log(`[Controller] Executando getAllUsers (Request ID: ${req.requestInfo.requestId})`);
    const users = userService.getAllUsers();

    return res.status(200).json({
      sucesso: true,
      mensagem: 'Usuários listados com sucesso.',
      total: users.length,
      dados: users
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /users/:id - Busca um usuário por ID.
 */
function getUserById(req, res, next) {
  try {
    const id = req.parsedId || Number(req.params.id);
    console.log(`[Controller] Executando getUserById para ID ${id}`);
    const user = userService.getUserById(id);

    return res.status(200).json({
      sucesso: true,
      mensagem: 'Usuário encontrado com sucesso.',
      dados: user
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /users - Cadastra um novo usuário.
 */
function createUser(req, res, next) {
  try {
    const { name, email } = req.body;
    console.log(`[Controller] Executando createUser para "${name}" (${email})`);
    const newUser = userService.createUser({ name, email });

    return res.status(201).json({
      sucesso: true,
      mensagem: 'Usuário cadastrado com sucesso.',
      dados: newUser
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /users/:id - Atualiza um usuário existente.
 */
function updateUser(req, res, next) {
  try {
    const id = req.parsedId || Number(req.params.id);
    const { name, email } = req.body;
    console.log(`[Controller] Executando updateUser para ID ${id}`);
    const updatedUser = userService.updateUser(id, { name, email });

    return res.status(200).json({
      sucesso: true,
      mensagem: 'Usuário atualizado com sucesso.',
      dados: updatedUser
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /users/:id - Remove um usuário existente.
 */
function deleteUser(req, res, next) {
  try {
    const id = req.parsedId || Number(req.params.id);
    console.log(`[Controller] Executando deleteUser para ID ${id}`);
    const removedUser = userService.deleteUser(id);

    return res.status(200).json({
      sucesso: true,
      mensagem: 'Usuário removido com sucesso.',
      dados: removedUser
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
