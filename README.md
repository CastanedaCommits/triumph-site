# Triumph Site

Static puzzle site with:

- a hardcoded password gate using `Pass`
- five client-side questions
- a final reveal of `/triumph`

## Files

- `index.html`: page structure
- `styles.css`: aero-inspired visual styling
- `app.js`: password check, progress state, and question logic

## Local Preview

Open `index.html` directly in a browser, or run a simple static server from this folder.

## Notes

- The password is hardcoded in `app.js`.
- Progress is stored in `localStorage`.
- The gate state is stored in `sessionStorage`.
