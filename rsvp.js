const form = document.getElementById('rsvp-form');
const submitButton = form.querySelector('button[type="submit"]');

const toast = document.getElementById('rsvp-toast');
const toastTitle = document.getElementById('toast-title');
const toastMessage = document.getElementById('toast-message');
const toastIcon = document.getElementById('toast-icon');
const toastClose = document.getElementById('toast-close');

let toastTimeout;

function hideToast() {
    clearTimeout(toastTimeout);
    toast.hidden = true;
}

function showToast(success) {
    clearTimeout(toastTimeout);

    toast.classList.toggle('success', success);
    toast.classList.toggle('error', !success);

    toastIcon.textContent = success ? '✓' : '!';

    toastTitle.textContent = success
        ? "You're on the list!"
        : 'Oops... Scandal alert!';

    toastMessage.textContent = success
        ? 'Sua resposta foi registrada com sucesso.'
        : 'Não foi possível registrar sua resposta. Tente novamente.';

    toast.hidden = false;
    toastTimeout = setTimeout(hideToast, 8000);
}

toastClose.addEventListener('click', hideToast);

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    hideToast();

    const formData = new FormData(form);

    const nome = formData.get('nome');
    const presenca = formData.get('presenca');

    submitButton.disabled = true;
    setLoading(form, true);

    try {
        const response = await fetch('/api/rsvp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nome,
                presenca
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error('Erro ao enviar resposta');
        }

        form.reset();
        showToast(true);

    } catch (error) {
        showToast(false);

    } finally {
        submitButton.disabled = false;
        setLoading(form, false);
    }
});

function setLoading(form, loading) {
    form.classList.toggle('is-loading', loading);
    form.setAttribute('aria-busy', String(loading));

    form.querySelectorAll('input, button').forEach(element => {
        element.disabled = loading;
    });
}