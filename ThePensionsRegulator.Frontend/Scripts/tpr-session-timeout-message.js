
const PLACEHOLDER = '{remainingTime}';
const ONE_SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;
const SESSION_TIMEOUT_CHANNEL = 'tpr-session-timeout';

let dialog;
let config;
let extentionButton;
let extendSessionCallback;
let countdowns = [];
let expiryTime;
let timer;
let channel;
let currentInstance;
let statusAnnouncement;

let isExtending = false;
let isExpired = false;

/*Configuration*/
function getConfiguration(element) {
    return {
        timeoutMs: Number(element.dataset.timeoutMs),
        extensionMs: Number(element.dataset.extensionMs),
        warningMs: Number(element.dataset.warningMs),
        expiryUrl: element.dataset.sessionTimeoutExpiryUrl || undefined
    };
}

function validateConfig(configuration, button, callback, syncAcrossTabs) {
    const hasValidTimeout = Number.isFinite(configuration.timeoutMs) && configuration.timeoutMs > 0;
    const hasValidWarning = Number.isFinite(configuration.warningMs) && configuration.warningMs >= 0 && configuration.warningMs <= configuration.timeoutMs;
    const hasValidSyncAcrossTabs = syncAcrossTabs === undefined || typeof syncAcrossTabs === 'boolean';

    if (!hasValidTimeout || !hasValidWarning) {
        throw new Error ('Invalid session timeout configuration.')
    }

    if (!hasValidSyncAcrossTabs) {
        throw new TypeError('syncAcrossTabs must be a boolean.');
    }

    if (!button) return;

    const hasValidExtension = Number.isFinite(configuration.extensionMs) && configuration.extensionMs > 0;
    const hasExtensionUrl = Boolean(button.dataset.sessionTimeoutExtendUrl);
    const hasExtensionCallback = typeof callback === 'function';

    if (!hasValidExtension || !hasExtensionUrl) {
        throw new Error ('Invlaid session extension configuration.')
    }

    if (!hasExtensionCallback) {
        throw new Error('An extension callback is required.')
    }
}

/*Time services*/
function getExpiryTime(durationMs) {
    return Date.now() + durationMs;
}

function getRemainingTime() {
    return Math.max(0, expiryTime - Date.now());
}

function getNextUpdateDelay(remainingMs) {
    const timeUntilWarning = remainingMs - config.warningMs;

    if (timeUntilWarning > 0) {
        return Math.min(ONE_SECOND_MS, timeUntilWarning);
    }

    return Math.min(ONE_SECOND_MS, remainingMs);
}

function formatUnit(value, unit) {
    return `${value} ${unit}${value === 1 ? '' : 's'}`;
}

function formatRemainingTime(remainingTimeMs) {
    const seconds = Math.ceil(remainingTimeMs / ONE_SECOND_MS);

    return seconds > SECONDS_PER_MINUTE
        ? formatUnit(Math.ceil(seconds / SECONDS_PER_MINUTE), 'minute')
        : formatUnit(seconds, 'second');
}

/*Countdown preperation*/
function createCountdown() {
    const countdown = document.createElement('span');
    countdown.setAttribute('data-session-timeout-countdown', '');
    countdown.setAttribute('role', 'timer');
    countdown.setAttribute('aria-live', 'off');
    return countdown;
}

function findPlaceholderNodes(content) {
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    const matchingNodes = [];

    while (walker.nextNode()) {
        if (walker.currentNode.textContent.includes(PLACEHOLDER)) {
            matchingNodes.push(walker.currentNode);
        }
    }

    return matchingNodes
}

function replacePlaceholders(node) {
    const fragment = document.createDocumentFragment();
    const countdowns = [];
    const textParts = node.textContent.split(PLACEHOLDER);

    for (let index = 0; index < textParts.length; index++) {
        if (index > 0) {
            const countdown = createCountdown();

            countdowns.push(countdown);
            fragment.append(countdown);
        }
        fragment.append(textParts[index]);
    }
    node.replaceWith(fragment);

    return countdowns;
}

function prepareCountdowns() {

    const content = dialog.querySelector('[data-session-timeout-content]') || dialog;

    const matchingNodes = findPlaceholderNodes(content);
    const countdonws = [];

    for (const node of matchingNodes) {
        countdonws.push(...replacePlaceholders(node));
    }

    return countdonws;
}

function restoreCountDowns() {
    for (const countdown of countdowns) {
        countdown.replaceWith(document.createTextNode(PLACEHOLDER));
    }
    countdowns = [];
}

/*Countdown updates */
function updateCountdowns(remainingTimeMs) {
    const formattedTime = formatRemainingTime(remainingTimeMs);

    for (const countdown of countdowns) {
        if (countdown.textContent !== formattedTime) {
            countdown.textContent = formattedTime;
        }
    }
}

function update() {
    if (!currentInstance || isExpired) return

    clearTimeout(timer);

    const remainingTimeMs = getRemainingTime();

    updateCountdowns(remainingTimeMs);

    if (remainingTimeMs > 0) {
        showWarning(remainingTimeMs);

        const delay = getNextUpdateDelay(remainingTimeMs);
        timer = setTimeout(update, delay);
    } else {
        handleExpiry();
    }
}

/*Warning dialog */
function showWarning(remaingTimeMs) {
    const warningThresholdReached = remaingTimeMs <= config.warningMs;

    const isDialogClosed = !dialog.open;

    if (warningThresholdReached && isDialogClosed) {
        dialog.showModal();
        dialog.focus();
    }
}

function closeWarning() {
    if (dialog.open) {
        dialog.close();
    }
}

/*Session expiry*/
function handleExpiry() {
    if (isExpired || isExtending) return;

    isExpired = true;

    closeWarning();

    const expiryEvent = new CustomEvent('tpr-session-timeout:expired', { bubbles: true, cancelable: true });

    const expiryUrl = config.expiryUrl;
    const shouldNavigate = dialog.dispatchEvent(expiryEvent);

    if (shouldNavigate && expiryUrl) {
        window.location.assign(expiryUrl);
    }
}

function setExpiryTime(newExpiryTime, broadcast = true)
{
    if (!currentInstance) return;

    if (!Number.isFinite(newExpiryTime)) { throw new TypeError('expiryTime must be a finite number.'); }

    if (newExpiryTime === expiryTime) return;

    expiryTime = newExpiryTime;
    isExpired = false;

    const remainingTimeMs = getRemainingTime();
    const isOutsideWarningPeriod = remainingTimeMs > config.warningMs;

    if (isOutsideWarningPeriod){
        closeWarning();
    }

    if (broadcast) {
        broadcastExpiryTime();
    }

    update();
}

/*Session extention*/
function getAnnouncementMessage(state) {
    return state
        ? statusAnnouncement.dataset.extensionSuccess
        : statusAnnouncement.dataset.extensionFailure;
}

function announceStatus(message) {
    const ownerDocument = dialog.ownerDocument;

    if (typeof ownerDocument.ariaNotify === 'function') {
        ownerDocument.ariaNotify(message); 
    } else {
        statusAnnouncement.textContent = message;
    }
}

function setExtentionInProgress(inProgress) {
    isExtending = inProgress;
    extentionButton.disabled = inProgress;
}

async function handleExtension() {
    const cannotExtend = !currentInstance || isExtending || isExpired;

    if (cannotExtend) return;

    const requestInstance = currentInstance;

   setExtentionInProgress(true);

    try {
        const extentionUrl = extentionButton.dataset.sessionTimeoutExtendUrl;

        const sessoionExtended = await extendSessionCallback(extentionUrl);                           

        const componentHasChanged = currentInstance !== requestInstance;

        if (componentHasChanged || isExpired) return;

        if (sessoionExtended !== true) { throw new Error('Session extention was not confirmed.') }

        const newExpiryTime = getExpiryTime(config.extensionMs);

        setExpiryTime(newExpiryTime);
        announceStatus(getAnnouncementMessage(true));

    } catch (error) {
        if (currentInstance === requestInstance) {
            handleExtentionError(error);
            announceStatus(getAnnouncementMessage(false));
        }
    } finally {
        if (currentInstance === requestInstance) {
            setExtentionInProgress(false);
            update();
        }
    }
}

function handleExtentionError(error) {
    console.error('Failed to extend session', error);

    const errorEvent = new CustomEvent('tpr-session-timeout:error', { detail: error, bubbles: true });

    dialog.dispatchEvent(errorEvent);
}

/*Cross-tab syncronisation*/
function initaliseChannel() {
    if (typeof BroadcastChannel === "undefined") return;

    channel = new BroadcastChannel(SESSION_TIMEOUT_CHANNEL);

    channel.addEventListener('message', handleExpiryUpdate);
}

function handleExpiryUpdate(event) {
    const newExpiryTime = event.data?.expiriryTime;

    if (!Number.isFinite(newExpiryTime)) return;

    const isNewerExpiryTime = newExpiryTime > expiryTime;

    if (isNewerExpiryTime) {
        setExpiryTime(newExpiryTime, false);
    }
}

function broadcastExpiryTime() {
    channel?.postMessage({ expiriryTime: expiryTime });
}

function closeChannel() {
    if (!channel) return;

    channel.removeEventListener('message', handleExpiryUpdate);

    channel.close();
    channel = undefined;
}

/*Event listners*/
function addEventListeners() {
    extentionButton?.addEventListener('click', handleExtension);

    document.addEventListener('visibilitychange', update)
    window.addEventListener('pageshow', update)
}

function removeEventListeners() {
    extentionButton?.removeEventListener('click', handleExtension);

    document.removeEventListener('visibilitychange', update)
    window.removeEventListener('pageshow', update)
}

/*Clean up*/
function destroy() {
    if (!currentInstance) return;

    currentInstance = undefined;
    clearTimeout(timer);

    removeEventListeners();
    closeChannel();
    restoreCountDowns(countdowns);

    if (isExtending) { setExtentionInProgress(false); }

    if (dialog.open) { dialog.close(); }

    dialog = undefined;
    config = undefined;
    extentionButton = undefined;
    extendSessionCallback = undefined;
    expiryTime = undefined;
    timer = undefined;

    isExpired = undefined;
    isExtending = undefined;
}

export function initSessionTimeout(element, options = {}) {
    if (currentInstance){
        if (dialog !== element) {
            throw new Error('Only one seesion timeout is supported per page');
        }
        return currentInstance;
    }

    const resolvedConfiguration = getConfiguration(element)

    const button = element.querySelector('[data-session-timeout-extend]');
    validateConfig(resolvedConfiguration, button, options.extendSession, options.syncAcrossTabs);

    dialog = element;
    config = resolvedConfiguration;
    extentionButton = button;
    extendSessionCallback = options.extendSession;
    statusAnnouncement = element.ownerDocument.getElementById('tpr-session-timeout-status');

    expiryTime = getExpiryTime(config.timeoutMs);

    const instance = {
        get expiryTime() {
            if (currentInstance === instance) {
                return expiryTime;
            }
        },
        set expiryTime(newExpiryTime) {
            if (currentInstance === instance) {
                setExpiryTime(newExpiryTime)
            }
        },

        destroy() {
            if (currentInstance === instance) {
                destroy();
            }
        }
    };

    currentInstance = instance;

    countdowns = prepareCountdowns();
    if (options.syncAcrossTabs !== false) {
        initaliseChannel();
    }
    addEventListeners();

    broadcastExpiryTime();
    update();

    return instance;
}
