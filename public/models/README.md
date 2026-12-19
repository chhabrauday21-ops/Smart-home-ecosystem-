# Original Engineering STL Models

Place your original CAD-exported `.stl` files in this directory (`public/models/`).
Vite serves everything in `public/models/` directly at `/models/<filename>.stl` in both development and production builds.

## Naming & Setup
1. Commit your `.stl` files here (for example: `public/models/ap01-housing.stl`).
   - Binary STL is strongly recommended over ASCII STL for faster downloads and smaller repository size.
   - Keep filenames lowercase with hyphens (no spaces or special characters).
2. No placeholder `.stl` files are stored here.
3. Once your original files are pushed to the repository, register them in `src/config/stlModels.ts` by setting:
   - `enabled: true` on the target product (`'air-purifier'` or `'waste-sorter'`).
   - Entries in `parts[]` referencing each filename (e.g. `file: 'ap01-housing.stl'`), CAD unit (`'mm'`, `'cm'`, or `'m'`), up-axis (`'Z'` or `'Y'`), material finish, and optional `explodedOffset`.
4. The reusable Three.js `STLLoader` helper is ready in `src/utils/stlModelLoader.ts`.
