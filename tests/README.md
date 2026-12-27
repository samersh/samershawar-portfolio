# Tests

Playwright regression suite for samershawar.com. It encodes the gates in `.kiro/specs/10-quality-gates` and the requirement ids in `docs/REQUIREMENTS.md`.

```bash
npm install            # once; also: npx playwright install chromium
npm test               # all three viewports, about 3 minutes
npm run test:desktop   # quicker loop while editing
npm run test:report    # open the HTML report after a failure
```

The config starts `python3 serve.py 4173` if nothing is listening there. Projects: `desktop` 1280 by 800, `mobile` 375 by 812 (Pixel 5 descriptor), `short` 1366 by 650 for the story on small laptops. Failures keep a trace and screenshot under `tests/results/`.

`workshops.spec.js` covers the workshops section and every page in `workshops/`.

`search.spec.js` and `harness.spec.js` need no browser: they check the search block, the LinkedIn inbox and the pre-push hook.

Third-party fetch failures (Google Fonts, jsDelivr) are not counted as console errors. The GSAP test is the one test that needs the network.
