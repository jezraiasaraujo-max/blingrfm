export default async function handler(req, res) {
  const { apiKey } = req.query;
  
  try {
    // Tentamos buscar os pedidos atendidos no Bling
    const response = await fetch('https://www.bling.com.br/Api/v3/pedidos/vendas?pagina=1&limite=100&situacao.id=9', {
      method: 'GET',
      headers: {
        'X-API-KEY': apiKey,
        'Accept': 'application/json'
      }
    });

    const data = await response.json();

    if (!response.ok) {
      // Se o Bling der erro, passamos a mensagem real para você
      return res.status(response.status).json({ 
        error: data.error?.message || 'Chave de API inválida ou sem permissão.' 
      });
    }

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Falha técnica na conexão com o servidor.' });
  }
}
