import '@testing-library/jest-dom';
import { jest } from '@jest/globals';
import * as sessionTimeout from '../Scripts/tpr-session-timeout-message';

let dialog;
let button;
let config;
let instance;

beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T12:00:00Z'));
    document.body.innerHTML = `
        <dialog class="tpr-session-timeout-warning" role="alertdialog" aria-describedby="description">
            <div id="description" data-session-timeout-content>Your session is about to expire. {remainingTime}</div>
            <button type="button" data-session-timeout-extend data-session-timeout-extend-url="/session/extend">Continue</button>
        </dialog>`;
    dialog = document.querySelector('dialog');
    const status = document.createElement('div');
    status.id = 'tpr-session-timeout-status';
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    status.dataset.extensionSuccess = 'Session extended';
    status.dataset.extensionFailure = 'Unable to extend your session';
    dialog.after(status);
    button = dialog.querySelector('button');
    dialog.showModal = jest.fn(() => { dialog.open = true; });
    dialog.close = jest.fn(() => { dialog.open = false; });
    config = {
        timeoutMs: 180000,
        extensionMs: 300000,
        warningMs: 60000,
        extendSession: jest.fn().mockResolvedValue(true)
    };
    dialog.dataset.timeoutMs = String(config.timeoutMs);
    dialog.dataset.extensionMs = String(config.extensionMs);
    dialog.dataset.warningMs = String(config.warningMs);
});

afterEach(() => {
    instance?.destroy();
    instance = undefined;
    jest.useRealTimers();
    jest.restoreAllMocks();
    document.body.innerHTML = '';
});

function initialise(options = config) {
    instance = sessionTimeout.initSessionTimeout(dialog, options);
    return instance;
}

describe('configuration and validation', () => {

    test.each([
        ['timeoutMs', 0],
        ['timeoutMs', -1],
        ['timeoutMs', undefined],
        ['timeoutMs', Infinity],
        ['extensionMs', 0],
        ['extensionMs', NaN],
        ['warningMs', -1],
        ['warningMs', Infinity],
        ['warningMs', 180001]
    ])('rejects invalid %s value %s', (name, value) => {
        if (value === undefined) {
            delete dialog.dataset[name];
        } else {
            dialog.dataset[name] = String(value);
        }

        expect(() => initialise()).toThrow(Error);
        expect(jest.getTimerCount()).toBe(0);
        expect(dialog.querySelector('[data-session-timeout-countdown]')).toBeNull();
    });

    test('accepts numeric data attributes', () => {
        expect(() => initialise()).not.toThrow();
        expect(jest.getTimerCount()).toBe(1);
        expect(dialog.querySelector('[data-session-timeout-countdown]')).not.toBeNull();
    });

    test('rejects a missing extension URL when a primary button is present', () => {
        delete button.dataset.sessionTimeoutExtendUrl;

        expect(() => initialise()).toThrow(Error);
        expect(jest.getTimerCount()).toBe(0);
    });

    test('rejects an invalid extension callback', () => {
        config.extendSession = undefined;
        expect(() => initialise(config)).toThrow(Error);
        expect(jest.getTimerCount()).toBe(0);
    });

    test('does not require extension settings without a primary button', () => {
        button.remove();
        delete dialog.dataset.extensionMs;

        expect(() => initialise({})).not.toThrow();
        expect(jest.getTimerCount()).toBe(1);
    });

    test('rejects a non-boolean syncAcrossTabs option', () => {
        expect(() => initialise({ ...config, syncAcrossTabs: 'false' })).toThrow('syncAcrossTabs must be a boolean.');
        expect(jest.getTimerCount()).toBe(0);
    });
});

describe('warning and countdown', () => {

    test('countdown should display when expected', () => {
        initialise();
        jest.advanceTimersByTime(config.timeoutMs - config.warningMs - 1);  
        expect(dialog.showModal).not.toHaveBeenCalled();
        jest.advanceTimersByTime(1);
        expect(dialog.showModal).toHaveBeenCalledTimes(1);
        expect(dialog.open).toBe(true);
        expect(dialog.querySelector('#description')).toHaveTextContent('Your session is about to expire.');
    });

    test('keeps the dialog open when the updated expiry is within warning period', () => {
        initialise();
        jest.advanceTimersByTime(config.timeoutMs - config.warningMs);
        instance.expiriryTime = Date.now() + 3000;
        expect(dialog.open).toBe(true);
        expect(dialog.close).not.toHaveBeenCalled();
        expect(dialog.showModal).toHaveBeenCalledTimes(1);
    });

    test('remaining time should updated correctly', () => {
        config.warningMs = 5000;
        dialog.dataset.warningMs = String(config.warningMs);
        initialise();
        jest.advanceTimersByTime(config.timeoutMs - config.warningMs);
        const countdown = dialog.querySelector('[data-session-timeout-countdown]');
        expect(countdown).toHaveTextContent('5 seconds');
        jest.advanceTimersByTime(1000);
        expect(countdown).toHaveTextContent('4 seconds');
    });

    test.each(['visibilitychange', 'pageshow'])('refreshes immediately on %s after browser suspension', (eventName) => {
        initialise();
        const expiryTime = Date.now() + config.timeoutMs;
        jest.setSystemTime(expiryTime - 25500);
        const target = eventName === 'pageshow' ? window : document;
        target.dispatchEvent(new Event(eventName));
        expect(dialog.open).toBe(true);
        expect(dialog.querySelector('[data-session-timeout-countdown]').textContent).toBe('26 seconds');
        jest.setSystemTime(expiryTime + 5000);
        target.dispatchEvent(new Event(eventName));
        expect(dialog.querySelector('[data-session-timeout-countdown]').textContent).toBe('0 seconds');
        expect(jest.getTimerCount()).toBe(0);
        expect(dialog.open).toBe(false);
        target.dispatchEvent(new Event(eventName));
        expect(dialog.open).toBe(false);
        expect(dialog.showModal).toHaveBeenCalledTimes(1);
    });

    test('default formatting holds minutes until the final 60-second countdown', () => {
        dialog.dataset.timeoutMs = '120000';
        dialog.dataset.warningMs = '120000';
        initialise();
        const countdown = dialog.querySelector('[data-session-timeout-countdown]');
        expect(countdown.textContent).toBe('2 minutes');
        const staticText = countdown.firstChild;
        jest.advanceTimersByTime(59000);
        expect(countdown.textContent).toBe('2 minutes');
        expect(countdown.firstChild).toBe(staticText);
        jest.advanceTimersByTime(1000);
        expect(countdown.textContent).toBe('60 seconds');
        jest.advanceTimersByTime(1000);
        expect(countdown.textContent).toBe('59 seconds');
        jest.advanceTimersByTime(59000);
        expect(countdown.textContent).toBe('0 seconds');
    });

});

describe('countdown placeholder', () => {

    test.each([
        '<p>Your session expires in {remainingTime}.</p>',
        '<p>Your session expires in <strong>{remainingTime}</strong>.</p>'
    ])('Content is successfully replaced when placeholder is present and surrounding html is preserved', (html) => {
        const content = dialog.querySelector('[data-session-timeout-content]');
        content.innerHTML = html;

        initialise();

        const countdown = content.querySelector('[data-session-timeout-countdown]');
        expect(countdown.tagName).toBe('SPAN');
        expect(dialog.querySelectorAll('[data-session-timeout-countdown]')).toHaveLength(1);
        expect(content.innerHTML).toContain(html.includes('<strong>') ? '<strong>' : '<p>');
    });
});

describe('session extension', () => {

    test('calls the application extension mechanism with the configured button URL', () => {
        initialise();
        jest.advanceTimersByTime(config.timeoutMs - config.warningMs);
        button.click();
        expect(config.extendSession).toHaveBeenCalledTimes(1);
        expect(config.extendSession).toHaveBeenCalledWith('/session/extend');
    });

    test.each([
        [true, false, 'Session extended'],
        [false, false, 'Unable to extend your session'],
        [new Error('Request failed'), false, 'Unable to extend your session'],
        [true, true, 'Session extended']
    ])('announces extension result %s (ariaNotify available: %s)', async (result, supportsAriaNotify, message) => {
        const originalAriaNotify = Object.getOwnPropertyDescriptor(document, 'ariaNotify');
        const ariaNotify = jest.fn();
        Object.defineProperty(document, 'ariaNotify', {
            configurable: true,
            value: supportsAriaNotify ? ariaNotify : undefined
        });

        try {
            jest.spyOn(console, 'error').mockImplementation(() => {});
            if (result instanceof Error) {
                config.extendSession.mockRejectedValue(result);
            } else {
                config.extendSession.mockResolvedValue(result);
            }
            initialise({ ...config, syncAcrossTabs: false });
            jest.advanceTimersByTime(config.timeoutMs - config.warningMs);

            button.click();
            await Promise.resolve();

            if (supportsAriaNotify) {
                expect(ariaNotify).toHaveBeenCalledTimes(1);
                expect(ariaNotify).toHaveBeenCalledWith(message);
                expect(dialog.nextElementSibling).toBeEmptyDOMElement();
            } else {
                expect(dialog.nextElementSibling).toHaveTextContent(message);
            }
        } finally {
            if (originalAriaNotify) {
                Object.defineProperty(document, 'ariaNotify', originalAriaNotify);
            } else {
                delete document.ariaNotify;
            }
        }
    });
});

describe('expiry events and navigation', () => {

    test.each([true, false])('navigates at expiry unless cancelled (cancelled: %s)', (cancelExpiry) => {
        const originalUrl = window.location.href;
        const expiryUrl = new URL('#session-timeout-expired', originalUrl).href;
        dialog.dataset.sessionTimeoutExpiryUrl = expiryUrl;
        const onExpired = jest.fn((event) => {
            if (cancelExpiry) event.preventDefault();
        });
        dialog.addEventListener('tpr-session-timeout:expired', onExpired);

        try {
            initialise();
            jest.advanceTimersByTime(config.timeoutMs);

            expect(onExpired).toHaveBeenCalledTimes(1);
            expect(window.location.href).toBe(cancelExpiry ? originalUrl : expiryUrl);

            expect(dialog.open).toBe(false);
            expect(dialog.close).toHaveBeenCalledTimes(1);
        } finally {
            window.history.replaceState(null, '', originalUrl);
        }
    });
});

describe('cross tab syncroisation', () => {

    test.each([undefined, true, false])('syncAcrossTabs %s controls channel use', async (syncAcrossTabs) => {
        const originalChannel = Object.getOwnPropertyDescriptor(window, 'BroadcastChannel');
        const channel = {
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            postMessage: jest.fn(),
            close: jest.fn()
        };
        const BroadcastChannel = jest.fn(() => channel);
        Object.defineProperty(window, 'BroadcastChannel', { configurable: true, writable: true, value: BroadcastChannel });

        try {
            initialise({ ...config, syncAcrossTabs });
            jest.advanceTimersByTime(config.timeoutMs - config.warningMs);
            button.click();
            await Promise.resolve();

            expect(config.extendSession).toHaveBeenCalledTimes(1);
            expect(instance.expiryTime).toBe(Date.now() + config.extensionMs);
            expect(dialog.open).toBe(false);
            expect(dialog.close).toHaveBeenCalledTimes(1);
            if (syncAcrossTabs === false) {
                expect(BroadcastChannel).not.toHaveBeenCalled();
            } else {
                expect(BroadcastChannel).toHaveBeenCalledWith('tpr-session-timeout');
                expect(channel.addEventListener).toHaveBeenCalledWith('message', expect.any(Function));
                expect(channel.postMessage).toHaveBeenCalledTimes(2);
                const laterExpiry = instance.expiryTime + 60000;
                channel.addEventListener.mock.calls[0][1]({ data: { expiriryTime: laterExpiry } });
                expect(instance.expiryTime).toBe(laterExpiry);
                expect(channel.postMessage).toHaveBeenCalledTimes(2);
            }
        } finally {
            instance?.destroy();
            instance = undefined;
            if (originalChannel) {
                Object.defineProperty(window, 'BroadcastChannel', originalChannel);
            } else {
                delete window.BroadcastChannel;
            }
        }
    });
});

describe('initialisation and destruction', () => {

    test('destroy closes an open dialog and stops its timers', () => {
        initialise();
        jest.advanceTimersByTime(config.timeoutMs - config.warningMs);
        expect(dialog.open).toBe(true);

        instance.destroy();

        expect(dialog.open).toBe(false);
        expect(dialog.close).toHaveBeenCalledTimes(1);
        expect(dialog.querySelector('[data-session-timeout-content]')).toHaveTextContent('{remainingTime}');
        expect(button.disabled).toBe(false);
        expect(jest.getTimerCount()).toBe(0);
        instance.destroy();
        expect(dialog.close).toHaveBeenCalledTimes(1);
        jest.advanceTimersByTime(config.timeoutMs);
        document.dispatchEvent(new Event('visibilitychange'));
        expect(dialog.open).toBe(false);
        expect(dialog.showModal).toHaveBeenCalledTimes(1);
        expect(jest.getTimerCount()).toBe(0);
    });
});
