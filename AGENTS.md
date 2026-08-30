# This is NOT the Next.js you know

This project pins `next@16.2.11`. That version has breaking changes from
older training data — APIs, conventions, and file structure may all differ.
`cookies()`, `headers()`, and dynamic route `params` are all **async** in
this version (`await cookies()`, `params: Promise<{...}>`). Read the relevant
guide in `node_modules/next/dist/docs/` before writing anything that touches
routing, cookies, headers, or metadata, and heed deprecation notices.
