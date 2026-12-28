# Verdandi — design

How every screen should look and behave. Colours and fonts live in `frontend/src/styles.css`; change them there, not in components.

## Feel

Calm, clean and elegant, without looking feminine or decorative. Minimal but not empty. It is a tool a specialist uses between two clients, mostly on a phone.

## Foundations

- **Components:** Tailwind and daisyUI. No second component library.
- **Icons:** lucide, thin line, one size per context.
- **Type:** Cormorant Garamond only for the brand name, Nunito for everything else, page titles included. The client-facing studio page is the exception: its headings use Cormorant Garamond and it has a warmer palette (`frontend/src/page.css`).
- **Colour:** warm cream and beige surfaces, dark brown text, one brown accent (`primary`). Red and green only for errors, success and statuses.
- **Surfaces:** subtle borders (`base-300`), soft shadows or none. Not every block needs a card.
- **Radius:** one for cards, one for fields; pill shape only for buttons and chips.
- **Motion:** short CSS transitions. No animation library until a screen needs one.

## Rules

- One primary action per screen.
- Clear hierarchy, consistent spacing, no oversized headings, no wasted space.
- Every control has visible hover, focus and active states.
- Every request has loading, empty and error states.
- Text contrast stays readable on a phone outdoors; no pale grey on cream.
- Forms: units inside the field, quick-choice buttons for common values, no browser spinners.
- Copy is in English and gender-neutral.
- Mobile first; check the rendered screen on phone and desktop and refine what looks off.
- Restyling does not rewrite working logic.

## Avoid

Purple gradients, glass effects, tilted mock-ups, decorative charts without real data, many accent colours, generic dashboard layouts.

## Ideas to use when the screen is built

- **Menu:** light tinted background on the active item instead of a solid button.
- **Calendar:** one day column (the specialist works alone), tinted appointment blocks, a "now" line.
- **Today:** an "Upcoming" list with small status labels.
