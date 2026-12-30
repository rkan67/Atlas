# Security

How the atlas protects itself, and what to do before you put it on the internet, is described in [SIKKERHED.md](SIKKERHED.md) (Danish).

In short: use a normal web server with an up-to-date PHP and https, block the folders `app`, `data` and `test` (Apache and IIS do it by themselves), choose a password of at least 12 characters in `app/config.php`, and run `kvalitet.php`.

## Found a security hole?

Please do not open a public issue. Use **Security, Report a vulnerability** on GitHub, so that it can be fixed before others hear about it. Only the latest version is supported.
