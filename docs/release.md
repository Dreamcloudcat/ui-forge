# Release process

## 1. Prepare the version

1. Update `version` in both `manifest.json` and `package.json`. The validator fails if they differ.
2. Add a `## [<version>] - YYYY-MM-DD` section to `CHANGELOG.md`. The validator fails without it.
3. Run the full local check:

```bash
npm ci
npm run check
git diff --check
npm run release:prepare
```

`release:prepare` writes:

- `release/ui-forge-v<version>/` with the release files and `SHA256SUMS`
- `release/ui-forge-v<version>/ui-forge-v<version>.zip`
- `release/ui-forge-v<version>/ui-forge-v<version>.zip.sha256`

`release/` is git-ignored.

## 2. Commit and tag

```bash
git add -A
git commit -m "release: v<version>"
git tag -a v<version> -m "UI Forge v<version>"
git push origin HEAD
git push origin v<version>
```

## 3. Publish

Pushing a `v*` tag runs `.github/workflows/release.yml`, which builds, validates, tests, packages, and creates the GitHub Release with the zip and sha256 attached. You can also run it from the Actions tab with **Run workflow** and a tag name.

To publish from your machine instead, with the GitHub CLI signed in:

```bash
gh release create v<version> \
  release/ui-forge-v<version>/ui-forge-v<version>.zip \
  release/ui-forge-v<version>/ui-forge-v<version>.zip.sha256 \
  --title "UI Forge v<version>" \
  --notes-file CHANGELOG.md
```

Use one route, not both: the workflow fails if the release already exists.

## Rollback

Delete the GitHub Release and the tag, fix, and release a new patch version. Do not reuse a version number.
