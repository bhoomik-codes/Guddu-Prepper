# Automatic Android Coach Preview releases

A push to `main` that changes Android code or bundled study assets starts the
**Publish Guddu Prepper Coach Preview** workflow. Web-only pushes do not
publish an APK. You can also use **Actions → Publish Guddu Prepper Coach Preview
→ Run workflow** on `main`. Each workflow run allocates its own increasing
version code and publishes a GitHub pre-release, so no manual tags are needed.
The website release and the original Android package are separate.

## One-time repository setup

For updates to install over an existing Coach Preview, CI must reuse the exact
private PKCS#12 key that signed Coach Preview 1.2.1 (alias `guddu-preview`).
A new key will not work. Keep the original backed up offline, and do not put it
in the repository, chat, or a file attachment.

With owner/admin access, open **Settings → Secrets and variables → Actions**
in the GitHub repository. Add these two repository secrets:

- `GUDDU_COACH_SIGNING_KEY_B64`: a base64 encoding of the existing private
  Coach PKCS#12 file. The repository owner can pipe it directly on Linux or
  macOS without printing it: `base64 < /path/to/existing-coach.p12 | gh secret set GUDDU_COACH_SIGNING_KEY_B64 --repo bhoomik-codes/Guddu-Prepper`.
- `GUDDU_COACH_SIGNING_PASSWORD`: the existing PKCS#12 password. Enter it in
  the secret form or through the interactive `gh secret set` prompt.

The expected fingerprint is public and pinned in the workflow. Missing secrets,
a different certificate, a failed build, or a renamed Android package prevent a
release. Never change the fingerprint to make a mismatched key work.

When the first run succeeds, look in **GitHub → Releases** for the Coach
pre-release. Under **Assets**, download `Guddu-Prepper-Coach-Preview.apk`.
Install it over the existing Coach version, without uninstalling, to keep progress.
