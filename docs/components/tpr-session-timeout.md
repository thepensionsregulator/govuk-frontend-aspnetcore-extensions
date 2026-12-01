# TPR session timeout

The session timeout component displays a warning before a user's session expires. You can show a countdown, let the user extend their session, and redirect them when the session expires.

Your application must provide the session-extension and sign-out endpoints. The component does not manage the server session.

## Example

Pass a `TprSessionTimeOutModel` to the `TPR/TPRSessionTimeOutWarning` partial view. Set the message and buttons in `Content`, and the session timings in `Settings`.

```razor
@using ThePensionsRegulator.Frontend.Models

@{
	var message = new TprSessionTimeOutModel
	{
        Content = new SessionTimeoutContent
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
		Settings = new SessionTimeoutSettings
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
Add the following script after the component to enable the warning and countdown. The `extendSession` callback receives the configured `PrimaryActionUrl` and uses it to request more time.

```razor
@Html.AntiForgeryToken()

<script type="module">
    import { initSessionTimeout } from '/ThePensionsRegulator.Frontend/js/tpr-session-timeout-message.js';

    const dialog = document.querySelector('[data-module="tpr-session-timeout"]');
    const timeout = initSessionTimeout(dialog, {
        extendSession: async (url) => {
            const response = await fetch(url, {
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


## Customising the message

Add `{remainingTime}` to `Content` wherever you want the countdown to appear. 

Use `ContentHtml` instead of `Content` for rich text. 

The countdown displays rounded-up minutes, then seconds for the final minute. Leave out the placeholder if you do not want to show a countdown.

## Handling expiry

Set `ExpiryUrl` to navigate to a page when the countdown reaches zero. The redirected page should inform the users that
thier session has timed out.

To prevent the configured navigation, add this handler before calling `initSessionTimeout`:

```javascript
dialog.addEventListener('tpr-session-timeout:expired', (event) => {
    event.preventDefault();
});
```

The dialog stays on the page when the countdown reaches zero.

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
| `Content` | `SessionTimeoutContent?` | Message text and buttons. |
| `Settings` | `SessionTimeoutSettings?` | Session timings and expiry destination. |

### `SessionTimeoutContent`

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

### `SessionTimeoutSettings`

| Property | Type | Description |
| --- | --- | --- |
| `RemainingTime` | `TimeSpan` | Remaining session lifetime when the component is initialised.|
| `ExtensionLength` | `TimeSpan` | Countdown duration after a successful extension. Must be provided when primary button is shown. |
| `WarningBeforeExpiry` | `TimeSpan` | How long before expiry to display the warning.|
| `ExpiryUrl` | `string?` | Optional page to navigate to when the countdown reaches zero. |

## Umbraco

The example Umbraco application supports configuring multiple variations of timeout messages

