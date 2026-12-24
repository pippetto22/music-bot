# Design system

The interface should feel like a quiet desk: what matters now is visible, everything else waits.

## Rules

1. **Copper means now.** The accent marks today, in focus, or needs you. It is never decoration.
2. **Red is late or destructive. Green is done.** Nothing else uses them, except where a status means exactly that.
3. **Colour never carries meaning alone.** There is always a word, an icon or a position too.
4. **One primary button per screen.**
5. **An empty state says what belongs there** and offers the first step.
6. **No invented numbers.** If something cannot be measured, say so.

## Tokens

Defined in `src/app/globals.css`, for dark (the default) and light. Use the names, never raw colours.

| Token | Use |
|---|---|
| `canvas`, `surface`, `raised`, `hover` | page, card, floating panel, hover and quiet fills |
| `line`, `line-strong` | separators, borders of controls |
| `ink`, `ink-2`, `ink-3` | text, secondary text, hints |
| `accent`, `info`, `success`, `danger` | each with a `-soft` background |
| `chart-1`, `chart-2` | the two chart series, tested for colour blindness on both backgrounds |

Type is Geist: `text-xl` for page titles, `text-sm` for content, `text-ui` for controls and details, `text-2xs` for badges. Numbers that line up use `tabular`.

## Behaviour

- **Phone:** bottom bar with capture in the middle, full-screen forms, tables become lists, filters scroll sideways.
- **Forms** open in a side panel, keep your input if saving fails, and ask before discarding it. `Ctrl Enter` saves.
- **Quick changes** (finish, pin, move) apply at once. Finishing a task can be undone; deleting asks first.
- **Boards** work with a mouse, a long press, or the keyboard: Space, arrows, Space.
- **Motion** is short, and off when the device asks for less.

`tests/e2e/quality.spec.ts` checks every page against WCAG 2.2 AA rules in both themes, and `mobile.spec.ts` checks that nothing is wider than the screen.
