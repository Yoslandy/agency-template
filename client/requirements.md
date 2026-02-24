## Packages
framer-motion | Page transitions, staggering, and scroll-triggered animations
react-dropzone | Better drag-and-drop file upload for product images

## Notes
- `wouter` used for routing. `<Link href="...">` does not wrap `<a>`.
- Tailwind configuration assumed to have `font-display` and `font-sans`.
- `framer-motion` used extensively for the modern SaaS feel.
- Image uploads post to `POST /api/uploads` expecting `{ url: string }`.
- Authentication uses `GET /api/user` for session checking. No signup page included as per requirements.
- Products price is stored in cents, displayed in dollars.
