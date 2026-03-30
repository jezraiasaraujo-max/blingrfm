/**
 * Proxy de API para Bling V3 - Versão de Diagnóstico
 * Este arquivo resolve o problema de CORS e fornece detalhes de erro precisos.
 */

export default async function handler(req, res) {
  // Configuração de CORS para permitir que seu site (frontend) acesse esta função
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-API-KEY, Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { apiKey } = req.query;

  // 1. Validar se a chave foi enviada
  if (!apiKey || apiKey.length < 10) {
    return res.status(400).json({ 
      error: 'API Key ausente ou muito curta.',
      help: 'Certifique-se de que está usando uma chave da API v3 do Bling.' 
    });
  }

  try {
    // 2. Chamada ao Bling seguindo a documentação V3
    // Endpoint: Pedidos de Venda (Filtrando apenas por pedidos Atendidos id=9)
    const url = 'https://www.bling.com.br/Api/v3/pedidos/vendas?pagina=1&limite=100&situacao.id=9';
    
    console.log(`Tentando conectar ao Bling com a chave: ${apiKey.substring(0, 5)}...`);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-API-KEY': apiKey,
        'Accept': 'application/json',
        'User-Agent': 'Vercel-RFM-Analyzer'
      }
    });

    const data = await response.json().catch(() => ({}));

    // 3. Tratamento de Erros baseado na Documentação
    if (!response.ok) {
      let errorMessage = 'Erro desconhecido no Bling.';
      
      // Mapeamento de erros comuns da doc do Bling
      if (response.status === 401) errorMessage = 'Chave de API inválida (Não autorizado).';
      if (response.status === 403) errorMessage = 'Sem permissão para ler Pedidos. Verifique as configurações do Usuário API no Bling.';
      if (response.status === 429) errorMessage = 'Limite de requisições excedido. Tente novamente em 1 minuto.';

      return res.status(response.status).json({ 
        error: errorMessage,
        blingCode: data.error?.type || 'N/A',
        blingDetails: data.error?.description || data.error?.message || 'Consulte o suporte do Bling.'
      });
    }

    // 4. Retorno de Sucesso
    return res.status(200).json(data);

  } catch (error) {
    console.error('Erro técnico no servidor:', error);
    return res.status(500).json({ 
      error: 'Falha técnica na conexão.',
      details: error.message 
    });
  }
}
