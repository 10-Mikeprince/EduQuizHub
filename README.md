# EduQuizHub

Mathematics quiz display with Lumina smartboard — desktop package (Electron).

## What’s included

| File | Purpose |
|------|---------|
| `index.html` | Full quiz + smartboard app |
| `main.js` | Electron window |
| `preload.js` | Safe desktop bridge |
| `package.json` | Build config (portable + installer) |
| `.github/workflows/build-windows.yml` | GitHub Actions CI |

## Run on your PC (development)

Requirements: [Node.js 20+](https://nodejs.org/)

```bash
npm install
npm start
```

## Build Windows apps on your PC

```bash
npm run dist
```

Output in `dist/`:

- **Portable** — `EduQuizHub-*-Portable-win-x64.exe` (no install)
- **Installer** — `EduQuizHub-*-win-x64.exe` (NSIS setup)

## GitHub Actions (automatic builds)

1. Push this folder to a GitHub repository.
2. Create a version tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

3. Open **Actions** → wait for the workflow.
4. Download both `.exe` files from **Releases**.

You can also run the workflow manually from the Actions tab (**workflow_dispatch**).

## Notes for schools

- **Portable** → copy to USB or shared folder; no admin rights needed.
- **Installer** → normal install, Start Menu + desktop shortcut, uninstall entry.
