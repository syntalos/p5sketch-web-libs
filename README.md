# Web libraries for the Syntalos p5.js Sketch module

The [p5.js Sketch](https://syntalos.org/docs/modules/p5sketch/) module of
[Syntalos](https://github.com/syntalos/syntalos) does not ship any JavaScript libraries.
It downloads what it needs when it is first used, and checks every file against a checksum
that is part of Syntalos.

That works well for libraries which are published as a single file, like p5.js itself.
The code editor of the module is [CodeMirror 6](https://codemirror.net/) though, which only
exists as a set of npm packages that have to be bundled before a web page can load them.
This repository does the bundling: it builds one file, `sketch-editor.min.js`, that is
attached to every release here and downloaded by the module from there.

The bundle is a small wrapper around CodeMirror (see `src/editor.js`) and defines a global
`SketchEditor`. The module only uses that wrapper, so CodeMirror can be updated here
without any change in Syntalos, as long as the wrapper stays the same.

## Building

```sh
npm ci
npm run build
```

The result is written to `dist/`. The build also prints the line for the `assets.toml`
of the module, with the checksum and size of the file.

## Making a release

1. Update the dependencies if you want to (`npm update`, then build and try the result).
2. Set the new version in `package.json`.
3. Tag the commit as `v<version>` and push the tag. The release workflow builds the file
   and attaches it to a release with that name.
4. In Syntalos, set the new version in `modules/p5sketch/assets.toml`, together with the
   checksum and size that the build has printed.

The workflow installs exactly the package versions of `package-lock.json`, so it builds
the same file as a local build from the same commit.

## Licenses

The bundle contains CodeMirror and its language packages, which are MIT-licensed.
Their license notices are put at the top of the built file.
