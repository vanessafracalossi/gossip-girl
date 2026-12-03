
const form = document.getElementById('rsvp-form');
const button = document.getElementById('rsvp-submit');
const feedback = document.getElementById('rsvp-feedback');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const dados = Object.fromEntries(
    new FormData(form)
  );

  button.disabled = true;
  button.textContent = 'Enviando...';
  feedback.textContent = '';

  try {
    const response = await fetch('/api/rsvp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dados)
    });

    const resultado = await response.json();

    if (!response.ok || !resultado.success) {
      throw new Error('Erro ao enviar');
    }

    feedback.textContent =
      'Resposta registrada!';

    feedback.className = 'rsvp-success';

    form.reset();

  } catch (error) {
    feedback.textContent =
      'Não foi possível enviar. Tente novamente.';

    feedback.className = 'rsvp-error';

  } finally {
    button.disabled = false;
    button.textContent = 'Enviar resposta';
  }
});
