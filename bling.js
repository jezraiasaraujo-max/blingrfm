// Este arquivo roda no servidor da Vercel (Node.js) e não tem trava de CORS.
export default async function handler(req, res) {
  const { apiKey, page } = req.query;

  if (!apiKey) {
    return res.status(400).json({ error: 'API Key é obrigatória' });
  }

  try {
    const targetUrl = `https://www.bling.com.br/Api/v3/pedidos/vendas?pagina=${page || 1}&limite=100&situacao.id=9`;
    
    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'X-API-KEY': apiKey,
        'Accept': 'application/json'
      }
    });

    const data = await response.json();
    
    // Adiciona headers de segurança e retorna os dados para o seu app
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Falha ao conectar com o Bling' });
  }
}