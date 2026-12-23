# Requirements: hero

## Introduction
The first screen. It has to say who this is, what they do and where to click, in the time it takes to decide whether to scroll.

### R1. Content
1. THE HERO SHALL show, in order: eyebrow "Hello, my name is", h1 "Samer Shawar" on two lines, lede, meta line, buttons, portrait. (FR-10)
2. The lede SHALL be one sentence and SHALL NOT name a device or a brand of hardware. Current: "Product designer. I turn research into products people can use, from a dispatch control room to the hands of a bystander giving first aid." (FR-11)
3. The meta line SHALL read "Co-founder of Novaid · Doha and Jerusalem · Open to senior product design roles".
4. Buttons: "See the work" (filled, `#work`) and "Download CV" (ghost, the CV PDF with the current `?v=`).

### R2. Layout
1. At or above 981px the hero SHALL be a two-column grid, text left, portrait bleeding to the right edge, min-height `100vh - 62px`.
2. Below 981px the portrait SHALL stack under the text at a 4:5 crop.

### R3. Portrait
1. The portrait SHALL appear only here on the homepage. (The contact band uses a different photo; see 08.)
