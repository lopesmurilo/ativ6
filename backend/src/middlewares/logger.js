/**
 * Middleware Global 1: Log de Acesso (Logger)
 *
 * No padrão Chain of Responsibility, este é o primeiro elo da corrente.
 * Responsabilidade:
 *  - Registrar a data/hora, o método HTTP e a URL de toda requisição recebida.
 *  - Aguardar a finalização da resposta (evento 'finish') para registrar o status HTTP e o tempo gasto.
 *  - Chamar next() para passar a requisição ao próximo middleware da cadeia.
 */
function logger(req, res, next) {
  const startTime = Date.now();
  const dataHora = new Date().toLocaleString('pt-BR');
  const { method, originalUrl } = req;

  console.log(`\n[1. Logger] [${dataHora}] -> Requisição recebida: ${method} ${originalUrl}`);

  // O evento 'finish' é disparado quando a resposta já foi enviada ao cliente,
  // garantindo que res.statusCode esteja preenchido com o status final.
  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    console.log(
      `[Logger - Resposta] [${dataHora}] <- ${method} ${originalUrl} | Status: ${res.statusCode} | Duração: ${durationMs}ms`
    );
  });

  // Passa o controle para o próximo middleware na cadeia (Chain of Responsibility)
  next();
}

module.exports = logger;
