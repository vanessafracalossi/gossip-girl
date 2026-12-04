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

function showToast(success, presenca = null) {
    clearTimeout(toastTimeout);

    const declined = success && presenca === 'nao';

    toast.classList.toggle('success', success && !declined);
    toast.classList.toggle('declined', declined);
    toast.classList.toggle('error', !success);

    if (!success) {
        toastIcon.textContent = '!';
        toastTitle.textContent = 'Oops... Scandal alert!';
        toastMessage.textContent =
            'Não foi possível registrar sua resposta. Tente novamente.';
    } else if (declined) {
        toastIcon.textContent = 'X';
        toastTitle.textContent = 'Missing in action?';
        toastMessage.textContent =
            'Sua ausência foi registrada. Parece que você terá que descobrir os escândalos pela boca de outra pessoa.';
    } else {
        toastIcon.textContent = '✓';
        toastTitle.textContent = "You're on the list!";
        toastMessage.textContent =
            'Sua presença foi confirmada com sucesso.';
    }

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
        showToast(true, presenca);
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