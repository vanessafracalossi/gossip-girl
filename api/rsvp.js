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
      console.warn('[RSVP] Dados inválidos');

      return res.status(400).json({
        success: false,
        error: 'Dados inválidos'
      });
    }

    // Verifica as variáveis sem expor seus valores.
    console.log('[RSVP] Variáveis de ambiente:', {
      googleScriptUrl: !!process.env.GOOGLE_SCRIPT_URL,
      rsvpToken: !!process.env.RSVP_TOKEN
    });

    if (
      !process.env.GOOGLE_SCRIPT_URL ||
      !process.env.RSVP_TOKEN
    ) {
      throw new Error('Variáveis de ambiente ausentes');
    }

    console.log('[RSVP] Enviando para o Google Apps Script');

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

    const responseText = await response.text();

    console.log('[RSVP] Retorno do Google Apps Script:', {
      status: response.status,
      ok: response.ok,
      contentType: response.headers.get('content-type'),
      redirected: response.redirected,
      body: responseText.slice(0, 2000)
    });

    let resultado;

    try {
      resultado = JSON.parse(responseText);
    } catch (error) {
      throw new Error(
        'O Google Apps Script não retornou um JSON válido'
      );
    }

    if (!response.ok) {
      throw new Error(
        `Google Apps Script retornou HTTP ${response.status}`
      );
    }

    if (!resultado?.success) {
      throw new Error(
        resultado?.error ||
        resultado?.message ||
        'Google Apps Script retornou success false'
      );
    }

    console.log('[RSVP] Resposta registrada com sucesso');

    return res.status(200).json({
      success: true
    });

  } catch (error) {
    console.error('[RSVP] Erro:', error.message);
    console.error('[RSVP] Stack:', error.stack);

    return res.status(500).json({
      success: false,
      error: 'Erro interno ao registrar resposta'
    });
  }
};