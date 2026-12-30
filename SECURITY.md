# Security policy

## Supported versions

Only the latest minor release receives fixes.

| Version | Supported |
| --- | --- |
| 0.2.x | Yes |
| < 0.2 | No |

## Reporting a vulnerability

Report privately through GitHub's **Security → Report a vulnerability** on this repository. Do not open a public issue.

Include the affected file, the steps to reproduce, and the impact. You will get a first response within 7 days.

## Scope

UI Forge ships Markdown instructions, JSON, and build scripts with no runtime dependencies. Relevant reports include:

- Instructions in `core/`, `knowledge/`, or `skill/` that lead agents to produce insecure code (for example, disabling CSRF protection, logging secrets, or unsafe `innerHTML` with user input).
- Build or release scripts that execute untrusted input or write outside the repository.
- Workflow configuration that exposes secrets or grants more permissions than needed.
