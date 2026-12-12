SLOT LAB — ORIGINAL ART PACK
================================

Contents
--------
cabinet-bg.webp            Portrait cabinet background (800 x 1200, q74)
cabinet-bg-alternate.webp  Alternate portrait background (800 x 1200, q74)

What the game loads
-------------------
unit7-face.webp            Unit 7 face (160 x 160, alpha)
symbol-gem.webp            Gem symbol (256 x 256, alpha)
symbol-crown.webp          Crown symbol (256 x 256, alpha)
symbol-scatter.webp        Gold star SCATTER symbol (256 x 256, alpha)
symbol-wild.webp           WILD badge artwork (256 x 256, alpha; no label)
symbol-7.webp              7 symbol (256 x 256, alpha)
symbol-a.webp              A symbol (256 x 256, alpha)
symbol-k.webp              K symbol (256 x 256, alpha)
symbol-q.webp              Q symbol (256 x 256, alpha)
symbol-j.webp              J symbol (256 x 256, alpha)
symbol-10.webp             10 symbol (256 x 256, alpha)

PNG masters (kept for re-export, not loaded)
-------------------------------------------
unit7-face.png (512 x 512)
symbol-gem.png (512 x 512)
symbol-crown.png (512 x 512)
symbol-scatter.png (512 x 512)
symbol-wild.png (512 x 512)
symbol-7.png (512 x 512)
symbol-a.png (512 x 512)
symbol-k.png (512 x 512)
symbol-q.png (512 x 512)
symbol-j.png (512 x 512)
symbol-10.png (512 x 512)

Notes
-----
- Foreground WebPs retain alpha transparency.
- The WebP files are sized for the slot grid (~44-70 px). They are ~95% smaller
  than the PNG masters: the whole symbol set is ~113 KB instead of ~1.8 MB,
  which matters on a phone. To re-export a master:
    ffmpeg -i symbol-gem.png -vf scale=256:256 -c:v libwebp -quality 82 symbol-gem.webp
- All art is original fantasy-vault-inspired artwork, with no copied game assets.
- The SCATTER star artwork intentionally contains no words; render the SCATTER
  label in the game UI in English or Greek.
- The WILD badge intentionally contains no letters; render the WILD label in UI.
- These are visual assets only; they do not change game math or logic.
