const AppError = require('../utils/AppError');

/**
 * Camada de Serviço (Service): Regras de Negócio e Armazenamento em Memória
 *
 * Mantém o armazenamento em memória (array) e as regras de negócio isoladas
 * dos middlewares de validação e dos controllers HTTP.
 */

let nextId = 3;

const users = [
  {
    id: 1,
    name: 'Ana Silva',
    email: 'ana.silva@email.com',
    criadoEm: '2026-01-10T10:00:00.000Z'
  },
  {
    id: 2,
    name: 'Carlos Souza',
    email: 'carlos.souza@email.com',
    criadoEm: '2026-01-10T10:30:00.000Z'
  }
];

/**
 * Busca o índice de um usuário pelo ID ou lança erro 404 caso não exista.
 */
function findUserIndexOrThrow(id) {
  const index = users.findIndex((user) => user.id === id);

  if (index === -1) {
    throw new AppError(`Usuário com ID ${id} não encontrado.`, 404);
  }

  return index;
}

/**
 * Retorna todos os usuários cadastrados.
 */
function getAllUsers() {
  return [...users];
}

/**
 * Busca um usuário específico pelo ID.
 */
function getUserById(id) {
  const index = findUserIndexOrThrow(id);
  return users[index];
}

/**
 * Cria um novo usuário após verificar se o e-mail já está em uso.
 */
function createUser({ name, email }) {
  const emailExists = users.some((user) => user.email === email);

  if (emailExists) {
    throw new AppError('Já existe um usuário cadastrado com este e-mail.', 409);
  }

  const newUser = {
    id: nextId++,
    name,
    email,
    criadoEm: new Date().toISOString()
  };

  users.push(newUser);
  return newUser;
}

/**
 * Atualiza um usuário existente pelo ID.
 */
function updateUser(id, { name, email }) {
  const index = findUserIndexOrThrow(id);

  const emailInUseByAnotherUser = users.some(
    (user) => user.email === email && user.id !== id
  );

  if (emailInUseByAnotherUser) {
    throw new AppError('Este e-mail já está sendo utilizado por outro usuário.', 409);
  }

  const updatedUser = {
    ...users[index],
    name,
    email,
    atualizadoEm: new Date().toISOString()
  };

  users[index] = updatedUser;
  return updatedUser;
}

/**
 * Remove um usuário existente pelo ID e retorna o registro removido.
 */
function deleteUser(id) {
  const index = findUserIndexOrThrow(id);
  const [removedUser] = users.splice(index, 1);
  return removedUser;
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
