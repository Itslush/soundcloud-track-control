# Preview service

The public site stays on GitHub Pages. Only `/soundcloud-tempo-control/api/`
is served by the Oracle VM at `88.96.45.138`, through the public hostname
`tempo.88-96-45-138.sslip.io`. Discord share pages and media use the same host.

Runtime files live in `/opt/tempo-preview`, owned by the `tempo` service account.
Node listens on loopback port 4322; nginx terminates HTTPS and forwards requests.
The proxy overwrites `X-Real-IP`, which the app trusts only from loopback when
`TRUST_LOOPBACK_PROXY=1`. Both layers limit requests. nginx access logging is off
so pasted track URLs are not retained in an access log.

`install-runtime.sh` is the bootstrap used for this VM, after installing nginx
and Python 3.12 from Oracle's package repositories. It checks the pinned Node
archive and installs yt-dlp from the hash-locked requirements file. It does not
request the certificate or install the HTTPS configuration; those follow once
port 80 is reachable.

The IP certificate uses Let's Encrypt's `shortlived` profile with webroot
`/var/www/tempo-acme`. `tempo-cert-renew.timer` checks twice daily and reloads nginx
after renewal. Keep port 80 open for validation. If the VM's public IP changes,
replace the certificate, nginx server names, and `PUBLIC_API_BASE` in the Pages
workflow before publishing.

The hostname has a separate certificate issued with the same webroot. The renewal
timer covers both certificates. Install `tempo-routes.conf` at
`/etc/nginx/tempo-routes.conf` and both HTTPS server files under
`/etc/nginx/conf.d/`. The IP server remains the default for clients without SNI.

Useful checks on the VM:

```sh
sudo systemctl status tempo-preview nginx tempo-cert-renew.timer
sudo journalctl -u tempo-preview -n 50 --no-pager
sudo /opt/tempo-certbot/bin/certbot renew --dry-run
curl https://tempo.88-96-45-138.sslip.io/soundcloud-tempo-control/api/status
```

For an application update, copy `server/`, `src/`, and `scripts/config.cjs`
to `/opt/tempo-preview`, reinstall the pinned requirements if they changed,
then restart `tempo-preview` and `tempo-shares` after checking that no render
is running. Back up the current runtime first and verify both services and
existing ready links after restarting.

Retain the VM's existing `release.config.json`. Its `siteUrl` path is still
`/soundcloud-tempo-control/`, which the preview router reads and nginx forwards.
The main repository's config uses `/soundcloud-track-control/` for GitHub Pages;
copying it over the VM config breaks existing API routes. Old website links
redirect through the compatibility site. Change the backend prefix only as a
separate coordinated migration, not during an ordinary code update.

Never copy private SSH keys,
GitHub credentials, or a developer's `.env` to the server.

## Community presets

The hostname includes `/etc/nginx/tempo-presets.conf` before the preview routes.
Copy `deploy/tempo-presets.conf` there and install `deploy/tempo-presets.service`
under `/etc/systemd/system`. The service uses Node 24 and its built-in SQLite.
Install only `server/presets/app.mjs` and `src/timeline/tempo-profile.js` under
`/opt/tempo-presets`, keeping their relative paths. Keep the installation
read-only for the service user. The database and its WAL live in the private
systemd state directory at `/var/lib/tempo-presets`. Back up with SQLite's
backup API before schema changes. Never replace the state directory on upgrades.

Run `systemctl daemon-reload` and `systemctl enable --now tempo-presets`.
Check `http://127.0.0.1:4326/soundcloud-tempo-control/api/presets/status`,
then `nginx -t` before a graceful nginx reload. Check the same path over
public HTTPS and confirm that the original preview health check still passes.
Removing the presets include from the hostname and reloading nginx disables
public access without changing the existing preview or render services.
