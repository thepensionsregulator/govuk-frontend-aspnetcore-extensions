# TPR session timeout

The session timeout component displays a warning before a user's session expires. You can show a countdown, let the user extend their session, carry out a secondary action such as signing out
and the option to redirect them when the session expires.

## Example

Pass a `TprSessionTimeOutModel` to the `TPR/TPRSessionTimeOutWarning` partial view. Set the message and buttons in `Content`, and the session timings in `Settings`.

```razor
@using ThePensionsRegulator.Frontend.Models

@{
	var message = new TprSessionTimeOutModel
	{
        Content = new TprSessionTimeoutContent
        {
            MessageKey = "default",
            Title = "Your session is about to expire",
    	    Content = "Your session will end in {remainingTime}. Select continue to keep working, or sign out.",
            DisplayPrimaryAction = true,
            PrimaryActionText = "Continue",
            PrimaryActionUrl = "/session/extend",
            DisplaySecondaryAction = true,
            SecondaryActionText = "Sign out",
            SecondaryActionUrl = "/sign-out"
        },
		Settings = new TprSessionTimeoutSettings
		{
			RemainingTime = TimeSpan.FromMinutes(20),
			ExtensionLength = TimeSpan.FromMinutes(20),
			WarningBeforeExpiry = TimeSpan.FromMinutes(2),
			ExpiryUrl = "/signed-out"
        }
	};
}

<partial name="TPR/TPRSessionTimeOutWarning" model="message" />
```

Set `RemainingTime` to the actual time remaining in the user's session when the component is initialised.

## Client-side support
Add the following script after the component to enable the warning and countdown. It reads `PrimaryActionUrl` from the primary button's `data-session-timeout-extend-url` attribute to request more time.

```razor
@Html.AntiForgeryToken()

<script type="module">
    import { initSessionTimeout } from '/ThePensionsRegulator.Frontend/js/tpr-session-timeout-message.js';

    const dialog = document.querySelector('[data-module="tpr-session-timeout"]');
    const primaryAction = dialog.querySelector('[data-session-timeout-extend]');
    const timeout = initSessionTimeout(dialog, {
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
</script>
```

initSessionTimeout returns a session timeout instance with the following members:

- expiryTime - The current expiry time. Can be read or updated; updating it resets the countdown to the new expiry time.
- destroy() - Stops the session timeout instance and removes its timers and event listeners.
For example:

```javascript
const timeout = initSessionTimeout(dialog,{
                    extendSession: myExtentionFunction()
                });

const currentExpiry = timeout.expiryTime;
timeout.expiryTime = confirmedExpiryTime;
timeout.destroy();
```

### Cross-tab synchronisation

The component synchronises expiry times across tabs by default using `BroadcastChannel`, ensuring that session extensions and new sessions accurately update the component’s timer. To disable this, set `syncAcrossTabs` to `false` when initialising it:

```javascript
const timeout = initSessionTimeout(dialog, {
    syncAcrossTabs: false,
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
```

With synchronisation disabled, extending the session in one tab does not update the countdown in other tabs.


## Customising the message

Add `{remainingTime}` to `Content` wherever you want the countdown to appear. 

Use `ContentHtml` instead of `Content` for rich text. 

The countdown displays rounded-up minutes, then seconds for the final minute. The placeholder can be omitted if no countdown is required.

## Handling expiry

Set `ExpiryUrl` to navigate to a page when the countdown reaches zero. The redirected page should inform the users that
thier session has timed out.

To prevent the configured navigation, add this handler before calling `initSessionTimeout`:

```javascript
dialog.addEventListener('tpr-session-timeout:expired', (event) => {
    event.preventDefault();
});
```

The dialog then closes once countdown reaches zero.

## Selecting a message

Set `Content.MessageKey` to identify different messages, then select one using a key supplied by your application:

```csharp
using ThePensionsRegulator.Frontend.Services;

var messageKey = YourMessageKeyService.GetMessageKey();
var message = TprSessionTimeOutMessageSelector.SelectByKey(messages, messageKey);
```

`messages` is a collection of `TprSessionTimeOutModel` instances. In the example Umbraco application, these are mapped from the message variants on the Settings node. The selector returns the model whose `Content.MessageKey` matches the supplied key.

Matching is case-insensitive. If no key matches, the first non-null message is returned. 

## API

### `TprSessionTimeOutModel`

| Property | Type | Description |
| --- | --- | --- |
| `Content` | `TprSessionTimeoutContent` | Message text and buttons. |
| `Settings` | `TprSessionTimeoutSettings` | Session timings and expiry destination. |

### `TprSessionTimeoutContent`

| Property | Type | Description |
| --- | --- | --- |
| `MessageKey` | `string?` | Stable key used to select a message variant. |
| `Title` | `string?` | Dialog heading. |
| `Content` | `string?` | Plain-text content, rendered inside a paragraph when `ContentHtml` is not set. |
| `ContentHtml` | `IHtmlContent?` | Rich content. Takes precedence over `Content` when set. |
| `DisplayPrimaryAction` | `bool` | Enables the primary button when `PrimaryActionText` is not blank. |
| `PrimaryActionText` | `string?` | Primary button label. |
| `PrimaryActionUrl` | `string?` | Session-extension URL passed to `extendSession`. Required when the primary button is shown. |
| `DisplaySecondaryAction` | `bool` | Enables the secondary link when its text and URL are not blank. |
| `SecondaryActionText` | `string?` | Secondary link label. |
| `SecondaryActionUrl` | `string?` | Secondary link destination. |

### `TprSessionTimeoutSettings`

| Property | Type | Description |
| --- | --- | --- |
| `RemainingTime` | `TimeSpan` | Remaining session lifetime when the component is initialised. |
| `ExtensionLength` | `TimeSpan` | Countdown duration after a successful extension. Must be provided when the primary button is shown. |
| `WarningBeforeExpiry` | `TimeSpan` | How long before expiry to display the warning. |
| `ExpiryUrl` | `string?` | Optional page to navigate to when the countdown reaches zero. |
| `SessionExtensionSuccessMessage` | `string` | Message announced to screen reader users when the session is successfully extended. Defaults to "Session has been extended". |
| `SessinExtensionFailureMessage` | `string` | Message announced to screen reader users when the session fails to extend. Defaults to "Session failed to extend". |

## Umbraco

Umbraco supports configuring the options described above, except for `RemainingTime`, `ExtensionLength`, and `WarningBeforeExpiry`, which should be defined within the application code.

To configure multiple session timeout messages, use the `TPR session timeout messages` Block List composition. If only one message is required, use the `TPR session timeout` element type composition instead.

Pass the content node where your message is configured and application-specific settings to `UmbracoTprSessionTimeoutModel` to map a single message from Umbraco:

```razor
@using ThePensionsRegulator.Frontend.Models
@using ThePensionsRegulator.Frontend.Umbraco.Models

@{
    var settings = Umbraco.ContentAtRoot().Single(x => x.ContentType.Alias == "settings");

    var message = new UmbracoTprSessionTimeoutModel(
        settings,
        PublishedValueFallback,
        new TprSessionTimeoutSettings
        {
            RemainingTime = TimeSpan.FromMinutes(20),
            ExtensionLength = TimeSpan.FromMinutes(20),
            WarningBeforeExpiry = TimeSpan.FromMinutes(2)
        });
}

<partial name="TPR/TPRSessionTimeOutWarning" model="message" />
```

 For multiple messages, use `UmbracoTprSessionTimeoutModel.CreateMessages()`:
 
 ```razor
@using ThePensionsRegulator.Frontend.Models
@using ThePensionsRegulator.Frontend.Services
@using ThePensionsRegulator.Frontend.Umbraco.Models

@{
    var settings = Umbraco.ContentAtRoot().Single(x => x.ContentType.Alias == "settings");

    var messages = UmbracoTprSessionTimeoutModel.CreateMessages(
        settings,
        PublishedValueFallback,
        new TprSessionTimeoutSettings
        {
            RemainingTime = TimeSpan.FromMinutes(20),
            ExtensionLength = TimeSpan.FromMinutes(20),
            WarningBeforeExpiry = TimeSpan.FromMinutes(2)
        });

    var message = TprSessionTimeOutMessageSelector.SelectByKey(
        messages,
        "default");
}

<partial name="TPR/TPRSessionTimeOutWarning" model="message" />
```