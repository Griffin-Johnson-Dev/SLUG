# SLUG 2.1.0 — native source and qualification

This release binds Linux E494 to the exact source of its self-hosted native fixed point. Driver: `linux/source/n2_module_compile.slg`. Windows R164 source is under windows/source/, with driver n2_windows_module_compile.slg. Hosted PE and actual native Windows qualification passed, including three additional byte-identical native self-builds.

- [Install](docs/INSTALL.md)
- [Language reference](docs/SLUG_V2_DOCUMENTATION_MASTER.md)
- [Diagnostics](docs/DIAGNOSTICS_GUIDE.md)
- [Performance evidence](docs/PERFORMANCE.md)
- [Linux qualification](qualification/LINUX.json)
- [Windows native qualification](qualification/WINDOWS.json)
- [Windows hosted qualification](qualification/WINDOWS_HOSTED.json)
- [DevKit qualification](qualification/DEVKIT.json)

No external language runtime is needed for ordinary native compilation. Python is used by the qualification harness. V1 remains separately documented.
