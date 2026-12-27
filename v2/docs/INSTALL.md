# Install SLUG 2.1.0

Choose the archive matching the operating system and x86-64 architecture: SLUG-2.1.0-linux-x86_64.zip or SLUG-2.1.0-windows-x86_64.zip. No Python, C compiler, LLVM or separate runtime is required to use the native compiler.

## Windows

1. Verify the ZIP hash: in PowerShell, run `Get-FileHash -Algorithm SHA256 .\SLUG-2.1.0-windows-x86_64.zip` and compare to SHA256SUMS.txt from the release.
2. Extract the ZIP. Keep Defender and real-time protection enabled; scan the extracted directory before executing. If flagged, stop and report the file/hash/detection rather than allowing or excluding it.
3. Open PowerShell in the extracted directory. The included hello.slg uses compact syntax.

```powershell
.\slug.exe hello.slg hello.exe
if ($LASTEXITCODE -ne 0) { throw 'Compilation failed' }
.\hello.exe
```

To install for your account, copy slug.exe into a user-local directory, such as `%LOCALAPPDATA%\Programs\SLUG\2.1.0\bin`. Add that directory to your user Path via Edit environment variables for your account; open a new terminal. Use `slug hello.slg hello.exe`. Keep V1 and V2 binaries distinct: both may be called slug, but V2 takes two paths rather than V1 subcommands. No administrator privileges are required for ordinary SLUG use.

## Linux

Verify the downloaded ZIP hash with `sha256sum SLUG-2.1.0-linux-x86_64.zip` and compare to SHA256SUMS.txt. Extract, then from the extracted directory:

```sh
chmod +x slug
./slug hello.slg hello
chmod +x hello
./hello
```

For a user-local installation, use a versioned directory, e.g.:

```sh
mkdir -p "$HOME/.local/slug/2.1.0/bin"
install -m 755 slug "$HOME/.local/slug/2.1.0/bin/slug"
export PATH="$HOME/.local/slug/2.1.0/bin:$PATH"
```

Add the export to your shell startup file if desired. This does not overwrite an existing V1 installation. E494 native x86-64 Linux is qualified. Windows R164 native x86-64 is also qualified. Other architectures and macOS are not certified.

## Editor and tests

For VS Code, open Extensions and install or update [SLUG Lang DevKit](https://marketplace.visualstudio.com/items?itemName=griffinjohnson.slug-devkit) (publisher griffinjohnson). The qualified companion version is 2.0.12; it is distributed separately through Marketplace. Set the native compiler path in settings if discovery does not find it. F5 and Ctrl+F5 provide the run/debug workflow; source-level breakpoints require future compiler metadata. The optional native debugger is separate. The V1 DevKit is not compatible with the V2 direct-input/output CLI. Editing plain .slg text and compiling directly works independently of an editor. Python 3.9+ is needed only for the optional release qualification harness, not the programming language. The first example prints 42. Error messages and guidance are described in DIAGNOSTICS_GUIDE.md.
