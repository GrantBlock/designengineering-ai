# Sculta: install and test brief

For: the builder chat (Claude Code on Grant's PC) · From: research session, 2026-12-10 · Status: **test only, nothing goes into DEAI yet**

## Goal

Install Sculta on this PC, run two test builds, connect it as an MCP server, and report the results to Grant. Do not add Sculta to the DEAI codebase, the P08 prototype or any spec. Grant wants to judge the test builds first.

## What Sculta is

Sculta is a small headless 3D modeling engine (written in Rust, published on npm as `sculta-3d`) made for AI agents. The agent writes a short script in Sculta's "Sculta-Pipe" language. Sculta builds a watertight solid in milliseconds, checks it, and exports GLB, STEP, STL, 3MF, OBJ, a dimensioned SVG blueprint or a PNG preview.

- Source: https://github.com/wrong-nebula/sculta (read `AGENTS.md` and `SKILL.md` there)
- npm package: `sculta-3d`, version 0.4.6 at the time of writing (released 2026-12-07)
- Commands in the package: `sculta` (the CLI) and `sculta-mcp` (the MCP server)
- **License: GPL-3.0-or-later.** Testing is fine. Flag this to Grant before any plan to ship it inside DEAI.

None of the commands below have been run yet; the research session could not run them. The two scripts are copied word for word from Sculta's `AGENTS.md`. If a command or flag fails, run `sculta --help` or `sculta spec`, fix it, and note the fix in your report.

## 1. Prerequisites

1. Check Node.js: `node -v`. If it's missing or older than v18, ask Grant to install the LTS version from https://nodejs.org (it needs his OK), then open a new terminal.
2. Make a test folder outside the repo, for example `C:\sculta-test` (Windows) or `~/sculta-test` (Mac).

## 2. Install the CLI

Either of these works:

- Run without installing: put `npx -y -p sculta-3d` in front of each command (for example `npx -y -p sculta-3d sculta spec`).
- Or install it globally: `npm install -g sculta-3d`, then use `sculta` directly.

Check the install:

```bash
sculta --help
sculta spec
```

`sculta spec` prints the Sculta-Pipe language reference (about 485 tokens). Read it before writing your own scripts.

## 3. Test build 1: one part

Save as `flange.sculta`:

```
flange = box(4, 2, 0.4)
  | mat("steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
```

Run it (the script goes in through standard input):

- Windows PowerShell:
  ```powershell
  Get-Content flange.sculta | sculta eval --strict --critique --out flange.glb --render flange.png --draw flange.svg
  ```
- Mac or Linux:
  ```bash
  sculta eval --strict --critique --out flange.glb --render flange.png --draw flange.svg < flange.sculta
  ```

Expected: a line that starts with `OK`, `WT=ok NM=0 B=0` for the part, and three files: `flange.glb`, `flange.png`, `flange.svg`.

## 4. Test build 2: two-part assembly in mm

Save as `assembly.sculta`:

```
units("mm")
base = box(40, 30, 5, z0=0)
pin = cyl(2, 10, z0=5)
```

Run with `--scene` so both parts are exported together:

```powershell
Get-Content assembly.sculta | sculta eval --strict --scene --out assembly.glb --render assembly.png
Get-Content assembly.sculta | sculta eval --strict --scene --out assembly.step
```

Expected: `assembly.glb` holds two separate, selectable parts named `base` and `pin`, and `assembly.step` is in millimetres.

## 5. Test build 3: a DEAI-style part

Using what you learned from `sculta spec`, build the first DEAI milestone part, a spacer: 20 mm outside diameter, 8.5 mm bore, 12 mm long, steel. Check that `cyl()`'s first argument is a radius or a diameter before writing it. Export `spacer.step`, `spacer.glb`, `spacer.svg` and `spacer.png`, and check the size the CLI reports against the target.

## 6. Connect the MCP server

Claude Code on Windows:

```powershell
claude mcp add sculta -- cmd /c npx -y -p sculta-3d sculta-mcp
```

Claude Code on Mac or Linux:

```bash
claude mcp add sculta -- npx -y -p sculta-3d sculta-mcp
```

Claude Desktop or Cursor: add this to the MCP config (on Windows, use `"command": "cmd"` and put `"/c", "npx"` at the front of `args` if `npx` alone does not start):

```json
{
  "mcpServers": {
    "sculta": {
      "command": "npx",
      "args": ["-y", "-p", "sculta-3d", "sculta-mcp"]
    }
  }
}
```

Restart the client and check that four tools appear: `eval`, `inspect`, `tx`, `export`. Then rebuild the spacer through MCP (one `eval` call with `strict: true` and `out: ["spacer.png", "spacer.glb", "spacer.step"]`), and try one change ("make the bore 10 mm") followed by `tx` undo.

## 7. What Grant needs to check by hand

1. Open `flange.glb` and `assembly.glb` in Windows 3D Viewer or https://gltf-viewer.donmccurdy.com.
2. Open `assembly.step` and `spacer.step` in his CAD program. Do the dimensions match, and is it a clean solid?
3. Look at `spacer.svg`. Is it close to a usable drawing?

## 8. Report back to Grant

Keep it short, in plain language:

- Install: worked or not, and any fixes needed (exact command changes).
- Each build: passed or failed, the CLI's `OK` line, and the output files.
- MCP: connected or not, and whether build, change and undo worked.
- Anything that looks like a limit for real engineering parts: fillets, chamfers, threads, tolerances, STEP quality.
- A reminder about the GPL-3.0 license.

Don't commit anything from the test folder to the repo.
