require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

app.listen(PORT, () => {
  console.log('==========================================================');
  console.log(` Servidor rodando em: http://localhost:${PORT}`);
  console.log(` Ambiente: ${NODE_ENV}`);
  console.log(' Rotas disponíveis:');
  console.log(`   GET    http://localhost:${PORT}/`);
  console.log(`   GET    http://localhost:${PORT}/users`);
  console.log(`   GET    http://localhost:${PORT}/users/:id`);
  console.log(`   POST   http://localhost:${PORT}/users`);
  console.log(`   PUT    http://localhost:${PORT}/users/:id`);
  console.log(`   DELETE http://localhost:${PORT}/users/:id`);
  console.log(`   GET    http://localhost:${PORT}/test-error`);
  console.log('==========================================================');
});
