import { initSessionTimeout } from '/ThePensionsRegulator.Frontend/js/tpr-session-timeout-message.js';

const dialog = document.querySelector('[data-module="tpr-session-timeout"]');
if (dialog) {
    const primaryAction = dialog.querySelector('[data-session-timeout-extend]');
    initSessionTimeout(dialog, {
        // Preview only: no server-side session is changed.
        extendSession: async () => {
            const response = await fetch(primaryAction.dataset.sessionTimeoutExtendUrl, {
                method: 'POST',
                redirect: 'error',
                headers: {
                    RequestVerificationToken: document.querySelector('input[name="__RequestVerificationToken"]').value
                }
            });
            return response.ok;
        }
    });
}
