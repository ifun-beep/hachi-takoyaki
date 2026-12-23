# Hachi Takoyaki front end: handoff

Run: `npm run dev`. Build: `npm run build`. Vite, ES modules and Three.js (loaded separately, builder only).

## Where things are
- `src/data.js`: all menu, sauce, drink and catering copy
- `src/state.js`: the current box, and items collected for a quote
- `src/pan.js`: hero pan. `src/craft.js`: four-step turn
- `src/takoyaki3d.js`: 3D box. `src/inside.js`: painted cross sections, used for the 3D cut face and the picker
- `src/order.js`: DM order slip. `src/catering.js`: estimator and quote form

## To wire up
| Marker | Where | What is needed |
|---|---|---|
| `data-todo="endpoint: catering-quote"` | `#quote-form` | Real POST. Today it writes up the request and offers email or copy. It never claims to have been sent. |
| `data-todo="photo: house-tiramisu"` | Catering vault | Dish photo. A typographic card stands in. |
| `data-todo="confirm: 6 pieces per guest planning guide"` | Estimator | Our assumption. Edit `PIECES_PER_GUEST` in `src/catering.js`. |
| `data-todo="verify: QR destination"` | Footer | Check where the supplied QR leads, and that its caption fits. |

## Good to know
- No prices were supplied, so none are shown. The order message asks Hachi to confirm the price and pickup spot.
- Instagram and Facebook cannot be prefilled from a link. Tapping either one copies the message first. SMS is prefilled.
- The estimator assumes one drink per guest when cloud drinks are included.
- Without WebGL, the builder shows the paper boat photo and every control still works.
- Fonts come from Google Fonts. Self-host them if privacy or offline use matters.
