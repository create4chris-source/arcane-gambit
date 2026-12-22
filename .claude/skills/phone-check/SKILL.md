---
name: phone-check
description: Take phone-sized screenshots of Arcane Gambit and look for layout problems. Use after any change to a component, style, board or text on screen, and when the owner asks to see how something looks.
---

# Phone check

1. Build: `npm run build`.
2. Take the pictures. Each `--tap` is the visible name of a button or tab, tapped in order:

```bash
node .claude/skills/phone-check/scripts/shoot.mjs                                # the home screen
node .claude/skills/phone-check/scripts/shoot.mjs --tap You --tap Look
node .claude/skills/phone-check/scripts/shoot.mjs --tap "Play against Pip" --tap "Switch to the flat board"
```

This saves an upright (360x740) and a sideways (740x360) picture in `.phone-check/`, and prints page errors and any control cut off at the side.

3. Open both pictures and look for cut-off or overlapping text, buttons under 40px, controls off screen and text that is hard to read.
4. Fix what you find, then take them again.
5. Send the owner the pictures of the screens that changed. Do not commit them.
