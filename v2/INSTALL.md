# Installing and using SLUG V2

**Version 2.0.0** · [Project home](../README.md) · [Language guide](DOCUMENTATION_MASTER.md) · [Release assets](https://github.com/Griffin-Johnson-Dev/SLUG/releases/tag/2.0.0)

This guide helps you start with a precompiled native SLUG compiler. You do not need to compile SLUG from source, install Python, Node, a C compiler, or install an editor extension.

## 1. Choose the right package

| System | Download | Compiler inside |
| --- | --- | --- |
| 64-bit Intel or AMD Windows | [SLUG-V2-windows-x86_64.zip](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2-windows-x86_64.zip) | `slug.exe` |
| x86-64 Linux, including WSL | [SLUG-V2-linux-x86_64.zip](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SLUG-V2-linux-x86_64.zip) | `slug` |

If you are using WSL, choose the Linux compiler when working inside your Linux shell. The Windows compiler runs directly in Windows PowerShell/Command Prompt. macOS, ARM and 32-bit targets are outside this release's verified scope.

The operating system's ordinary native execution support is required, but no additional language runtime is needed.

## 2. Verify the download (recommended)

The published archive checksums for 2.0.0 are:

| Archive | SHA-256 |
| --- | --- |
| Linux ZIP | `47aa8c20c80691b86fc31d58008e3db0c4a478dd730a1e726fba263dcc98ee2c` |
| Windows ZIP | `c571ba200bdb587c3e0b84a1e6cd4541ec82909a2ad771c709854ff43313e708` |

Windows PowerShell (in the download directory):

```powershell
Get-FileHash .\SLUG-V2-windows-x86_64.zip -Algorithm SHA256
```

Linux:

```bash
sha256sum SLUG-V2-linux-x86_64.zip
```

Compare the full digest to the table or to the [published checksum file](https://github.com/Griffin-Johnson-Dev/SLUG/releases/download/2.0.0/SHA256SUMS.txt). If it differs, stop and download the verified asset again. The platform ZIPs also have an internal SHA256SUMS.json. A checksum checks integrity, not authenticity by itself; get the files from the official repository release.

## 3. First installation: Windows

1. Open the folder where you downloaded the Windows ZIP.
2. Right-click it and select **Extract All**. Open the extracted folder that contains `slug.exe`.
3. You will see `slug.exe`, `hello.slg`, `README.txt`, `LICENSE`, and a file of internal hashes.
4. From that folder, select File Explorer's address bar, type `powershell`, and press Enter. (Alternatively, open PowerShell and use `cd` to navigate there.)
5. Run the following in PowerShell:

```powershell
.\slug.exe hello.slg hello.exe
if ($LASTEXITCODE -ne 0) { throw 'Compilation failed' }
.\hello.exe
```

The compiler prints progress while compiling. The generated program prints:

```text
42
```

No admin access, interpreter or separate installer is necessary.

Optional portable command installation: keep the original download intact and copy the compiler under a distinct name to avoid interfering with a pre-existing V1 installation. Run from the extracted folder:

```powershell
$slugBin = Join-Path $env:LOCALAPPDATA 'SLUG\2.0.0\bin'
New-Item -ItemType Directory -Path $slugBin -Force | Out-Null
Copy-Item .\slug.exe (Join-Path $slugBin 'slug-v2.exe')
$env:Path = "$slugBin;$env:Path"
Get-Command slug-v2.exe
```

The PATH change above applies to this terminal session. To use the command in new terminal windows, search Windows settings for **Edit environment variables for your account**, select the user Path variable, and add the directory displayed by `$slugBin`. Do not remove or overwrite your existing PATH entries. Restart the terminal afterward.

## 4. First installation: Linux

Extract the downloaded ZIP using a graphical archive manager, or with the `unzip` command if installed. For example, in its download directory:

```bash
mkdir -p ./slug-2.0.0-linux
unzip SLUG-V2-linux-x86_64.zip -d ./slug-2.0.0-linux
cd ./slug-2.0.0-linux
chmod +x slug
./slug hello.slg hello
chmod +x hello
./hello
```

The final command prints `42`.

Optional installation into your personal binary directory, without needing root or overwriting V1's `slug`:

```bash
mkdir -p "$HOME/.local/bin"
install -m 755 slug "$HOME/.local/bin/slug-v2"
export PATH="$HOME/.local/bin:$PATH"
command -v slug-v2
```

If your shell does not already include `$HOME/.local/bin` in PATH, add the export line once to the startup configuration appropriate for your shell. You can also invoke `"$HOME/.local/bin/slug-v2"` by absolute path without changing PATH.

## 5. Create your own project

Create a new directory e.g. `my-slug-project`. In a plain-text editor create `main.slg`. Save it as UTF-8 text, not a rich-text document and not a file ending in `.txt`.

```slug
co[42];
```

You can also write the same first program as simply `co42`, with neither brackets nor a semicolon. This is SLUG’s built-in terseness: many boundaries are inferred deterministically by the parser. The bracketed style is included to make the example approachable, not to require it. [See the verified terse syntax guide](TERSE_SYNTAX.md).

The platform-neutral compiler interface is:

```text
slug input.slg output-executable
```

With the optional command installations above, use:

**Windows**

```powershell
slug-v2.exe main.slg main.exe
if ($LASTEXITCODE -ne 0) { throw 'Compilation failed' }
.\main.exe
```

**Linux**

```bash
slug-v2 main.slg main
chmod +x main
./main
```

Without a command-path installation, provide the full path to your extracted compiler, or run it from the extracted folder. Quote paths containing spaces. Keep source and generated executable paths distinct. If a project has relative source imports, preserve its module structure and invoke the compiler from the appropriate source working directory.

For now there is no separately qualified V2 package manager, project-manifest command, installer, or VS Code integration. Do not invoke an older V1 CLI expecting V2 behavior. Compile and run directly as shown above.

## 6. Troubleshooting

| Symptom | What to check |
| --- | --- |
| Command not found or not recognized | Navigate to the extracted folder; use `.\slug.exe` on Windows or `./slug` on Linux; check PATH if using the optional installation. |
| Linux permission denied | Run `chmod +x slug` (and `chmod +x` on the generated output); check whether the directory is on a filesystem that permits executing files. |
| Incorrect executable format | Check that you selected the package matching your host and CPU architecture. |
| Input not found | Confirm your current directory, exact filename and extension; quote paths with spaces. |
| Compilation fails | Check the compiler's stderr and exit code. Do not run or trust a stale output executable. |
| Incorrect `ci prompt must be string` or incomplete-program error | These can be misleading compiler diagnostics in V2.0.0. Reduce the source to a reproducible example and report it; see the [diagnostics roadmap](DIAGNOSTICS_ROADMAP.md). |
| VS Code DevKit works only with old CLI | The V1 extension is preserved but not certified for V2. Use plain-text editing plus the terminal. |

If reporting a defect, provide the exact compiler hash and platform, the minimal program, the command, expected and observed outputs, and exit code. The compiled program is not sandboxed, so only execute code you trust.

## 7. For compiler developers and auditors

Read [the V2 Documentation Master](DOCUMENTATION_MASTER.md) and select the qualification kit listed in [the repository's build and verification section](../README.md#build-and-verify-the-compiler). The kits include exact source, original seeds, native compiler generations, test data and validation scripts. Python and PowerShell are needed by those scripts, not by SLUG compilation itself.

The release-pinned compiler hashes are:

| Platform | SHA-256 of executable |
| --- | --- |
| Linux OPT117 | `10dd5d46f2c5185de162ffb58e4fabf732ac4c918ef588fc52d40536ee158ac8` |
| Windows R23 | `a7e9fbe8caec0958806610ac5220507e77b5643a10f798cdd2d26637d38693af` |

V2.0.0 is the first qualified native V2 release. Neither unqualified future builds nor the generated GitHub source ZIPs should be substituted for the exact, published compiler distributions or evidence without checking the manifests.
