# Design: deployment
Static site, Vercel project linked to the GitHub repository, production branch `main`. DNS for samershawar.com points at Vercel; `www` is the canonical host. The confirmation loop used in development: curl the homepage with a cache-busting query every 15 s up to eight times, grep for the expected version and string.
