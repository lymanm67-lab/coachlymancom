# Architecture rules

- Public recurring scheduling blocks must be limited to active hosts with a published slug using a private-schema boolean helper; keep OAuth host records private while preserving anonymous booking links.
- Promotion reads require an explicit assigned user ID or server-verified admin role; only admins maintain assignments to prevent self-granted access.
- Public flipbook pages use a published-slug image-only reader; storage reads stay owner/admin-bound and source PDFs are never served by the public reader.