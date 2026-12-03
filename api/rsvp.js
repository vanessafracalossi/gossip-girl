
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false });
  }

  try {
    const { nome, presenca } = req.body || {};

    if (
      typeof nome !== 'string' ||
      !nome.trim() ||
      nome.length > 150 ||
      !['sim', 'nao'].includes(presenca)
    ) {
      return res.status(400).json({ success: false });
    }

    const response = await fetch(
      process.env.GOOGLE_SCRIPT_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nome: nome.trim(),
          presenca,
          token: process.env.RSVP_TOKEN
        })
      }
    );

    const resultado = await response.json();

    if (!response.ok || !resultado.success) {
      throw new Error('Erro ao salvar resposta');
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    return res.status(500).json({ success: false });
  }
};
