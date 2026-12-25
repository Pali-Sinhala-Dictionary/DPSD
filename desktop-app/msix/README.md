# Microsoft Store (MSIX)

| ගොනුව | කාර්යය |
|---|---|
| `identity.json` | Partner Center → **Product identity** හි අගයන් (`Package/Identity/Name`, `Publisher`, `PublisherDisplayName`) සහ වෙන් කළ නම. **දැනට ඇත්තේ තාවකාලික අගයන්ය** |
| `AppxManifest.template.xml` | MSIX manifest |
| `Assets/` | Windows icons (Start, taskbar, tiles) → `make-icons.py` මගින් `icon-512x512.png` වෙතින් සාදයි |
| `store/app-tile-icon-300x300.png` | Store listing → 1:1 App tile icon |
| `store/screenshots` | Store listing → Desktop screenshots (1920×1080) → `make-screenshots.mjs` |

**.msix සෑදීම:** GitHub → Actions → "MSIX (Microsoft Store)" → Run workflow → Artifacts → `psed-msix-store`.
