# Lessons

## Web-first edits
- When the user asks for a feature change, edit and verify the web app first.
- Do not sync Capacitor, build APKs, or reload the simulator unless the user explicitly asks for APK compilation and installation.
- If APK verification is needed later, treat it as a separate step after web changes are complete.

## Directional alignment
- When a user says "center", verify whether they mean vertical, horizontal, or both.
- Preserve the axis the user did not ask to change unless the wording is unambiguous.
