# Localised title "Error:" prefix

## Context

When a page is returned with invalid `ModelState`, the title is prefixed for accessibility (for example `Error: Page title`).

This package now localises that prefix (for example Welsh `Gwall:`), based on the current UI culture.

## Flow

1. Your view renders `<title>`.
2. `TitleTagHelper` resolves the prefix in this order:
   - `error-prefix` attribute (if present)
   - package localisation resource (`TitleTagHelper.[culture].resx`)
   - fallback `Error:`
3. On invalid `ModelState`, the helper prepends the prefix and adds:
   - `data-govuk-error-prefix="..."`
4. Client-side title updates reuse `data-govuk-error-prefix`.

## `<head>` implementation change for consumers

Use a plain title so localisation can come from the helper:

```cshtml
<title>@ViewData["Title"]</title>
```

Avoid hardcoding this unless you intentionally want a fixed value:

```cshtml
<title error-prefix="Error: ">@ViewData["Title"]</title>
```
