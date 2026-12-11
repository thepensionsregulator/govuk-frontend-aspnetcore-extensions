import { initSessionTimeout } from '/ThePensionsRegulator.Frontend/js/tpr-session-timeout-message.js';

const before = document.querySelector('.session-timeout-before');
const extended = document.querySelector('.session-timeout-extended');
const expired = document.querySelector('.session-timeout-expired');

before.hidden = false;
extended.hidden = true;
expired.hidden = true;

const dialog = document.querySelector('[data-module="tpr-session-timeout"]');
if (dialog) {

    dialog.addEventListener('tpr-session-timeout:expired', (event) => {
        event.preventDefault();
        before.hidden = true;
        extended.hidden = true;
        expired.hidden = false;
    });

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

            if (response.ok) {
                before.hidden = true;
                extended.hidden = false;
                expired.hidden = true;
            }
            return response.ok;
        }
    });
}


