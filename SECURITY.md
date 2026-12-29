# Security

A film is code: `film/world.mjs` and `film/shots/*.mjs` are written by your coding agent and run in a browser on your computer. What the engine does about that:

- The page can load files from the `film/` folder of this one project, and nothing else. Every other address is blocked.
- The browser starts with an empty profile. It has none of your sign-ins.
- The first walk through a project skips files that look like secrets (`.env`, keys, credentials). It lists names, not contents.
- Quotations are read only from inside the project folder.
- Nothing is sent anywhere. There is no account, no key and no counting of use.

Your agent has its own rights and its own rules, and this server does not change them. Do not run a `film/` folder from somebody you do not trust.

To report a fault, use "Report a vulnerability" under the Security tab of the repository.
