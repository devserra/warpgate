// Values from the backend that the UI shows as they are
const VALUE_LABELS: Record<string, string> = {
    // TicketRequestStatus. "Pending" is also a state of credentials, where it
    // needs another translation.
    // @wc-context: ticket request
    Pending: 'Pending',
    Approved: 'Approved',
    Denied: 'Denied',
    // ListenerState
    Listening: 'Listening',
    Disabled: 'Disabled',
    BindFailed: 'BindFailed',
    // BootstrapThemeColor
    Primary: 'Primary',
    Secondary: 'Secondary',
    Success: 'Success',
    Danger: 'Danger',
    Warning: 'Warning',
    Info: 'Info',
    Light: 'Light',
    Dark: 'Dark',
}

export function valueLabel(value: string): string {
    return VALUE_LABELS[value] ?? value
}

// Warnings about the config and the encryption keys, word for word as in the
// backend, where `{…}` is a value. `npm run i18n` lists those that it changed.
const WARNING_LABELS: Record<string, string> = {
    'Ignoring unknown config key `{path}` — likely a typo or a misplaced key; it has NO effect':
        'Ignoring unknown config key `{path}` — likely a typo or a misplaced key; it has NO effect',
    'The `web_admin` config section is deprecated. Rename it to `http`.':
        'The `web_admin` config section is deprecated. Rename it to `http`.',
    'Deprecated duration format for `ssh.keepalive_interval` — replace it with `{humantime}`':
        'Deprecated duration format for `ssh.keepalive_interval` — replace it with `{humantime}`',
    'The `ssh.{option}` config option is deprecated. Its value has been imported into the database, you can remove it from the file.':
        'The `ssh.{option}` config option is deprecated. Its value has been imported into the database, you can remove it from the file.',
    'The `recordings` config section is deprecated. Its values have been imported into the database, you can remove this section from the file.':
        'The `recordings` config section is deprecated. Its values have been imported into the database, you can remove this section from the file.',
    'The SSO provider config has been imported into the database and are editable in the UI. You can remove the `sso_providers` config section.':
        'The SSO provider config has been imported into the database and are editable in the UI. You can remove the `sso_providers` config section.',
    'The SOCKS listener is off: SOCKS is not encrypted, and `socks.listen` is set to the non-loopback address `{}`. Set `socks.allow_cleartext: true` to listen there.':
        'The SOCKS listener is off: SOCKS is not encrypted, and `socks.listen` is set to the non-loopback address `{}`. Set `socks.allow_cleartext: true` to listen there.',
    'Your `external_host` config option is set to `{ext}`, which is not a hostname and will be ignored. {tip}':
        'Your `external_host` config option is set to `{ext}`, which is not a hostname and will be ignored. {tip}',
    'Your `external_host` config option is set to `{ext}` - only `{host}` will be used. {tip}':
        'Your `external_host` config option is set to `{ext}` - only `{host}` will be used. {tip}',
    '`external_host` takes a bare hostname - set the external port via the `http.external_port` instead.':
        '`external_host` takes a bare hostname - set the external port via the `http.external_port` instead.',
    '`WARPGATE_ENCRYPTION_KEY_OLD` is set without `WARPGATE_ENCRYPTION_KEY`: existing credentials stay readable, but new credentials will be stored unencrypted.':
        '`WARPGATE_ENCRYPTION_KEY_OLD` is set without `WARPGATE_ENCRYPTION_KEY`: existing credentials stay readable, but new credentials will be stored unencrypted.',
    'Target credentials are stored unencrypted. Set the `WARPGATE_ENCRYPTION_KEY` environment variable to encrypt them at rest: https://warpgate.null.page/encryption/':
        'Target credentials are stored unencrypted. Set the `WARPGATE_ENCRYPTION_KEY` environment variable to encrypt them at rest: https://warpgate.null.page/encryption/',
    'The cluster encrypts credentials with key {current_fp}, but WARPGATE_ENCRYPTION_KEY is not set on this node, so stored credentials cannot be used here.':
        'The cluster encrypts credentials with key {current_fp}, but WARPGATE_ENCRYPTION_KEY is not set on this node, so stored credentials cannot be used here.',
    "This node's encryption key ({own}) is not the cluster's current encryption key ({current_fp}). Stored credentials cannot be used on this node until its WARPGATE_ENCRYPTION_KEY is updated.":
        "This node's encryption key ({own}) is not the cluster's current encryption key ({current_fp}). Stored credentials cannot be used on this node until its WARPGATE_ENCRYPTION_KEY is updated.",
    '{count} stored credential(s) were encrypted with a key other than the current `WARPGATE_ENCRYPTION_KEY` ({}) and cannot be used: {list}':
        '{count} stored credential(s) were encrypted with a key other than the current `WARPGATE_ENCRYPTION_KEY` ({}) and cannot be used: {list}',
    '{count} stored credential(s) are encrypted, but `WARPGATE_ENCRYPTION_KEY` is not set, so those targets cannot be connected to: {list}':
        '{count} stored credential(s) are encrypted, but `WARPGATE_ENCRYPTION_KEY` is not set, so those targets cannot be connected to: {list}',
    'SSH host keys are still read from {} and imported into the database. Remove the `ssh.keys` config option and delete the key files to complete the migration; in the future Warpgate will stop reading these files.':
        'SSH host keys are still read from {} and imported into the database. Remove the `ssh.keys` config option and delete the key files to complete the migration; in the future Warpgate will stop reading these files.',
    '`ssh.keys` points to {} but holds no host keys; the database keys are used. Remove this option from the config.':
        '`ssh.keys` points to {} but holds no host keys; the database keys are used. Remove this option from the config.',
}

/** A warning in the language of the UI, or as it is if it isn't a known one */
export function warningLabel(warning: string): string {
    for (const [template, label] of Object.entries(WARNING_LABELS)) {
        const names: string[] = template.match(/\{\w*\}/g) ?? []
        const pattern = template
            .split(/\{\w*\}/)
            .map(text => text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&'))
            .join('(.*)')
        const values = warning.match(new RegExp(`^${pattern}$`, 's'))?.slice(1)
        if (values) {
            // A value can be another warning, like the `{tip}` above
            return label.replace(/\{\w*\}/g, name =>
                warningLabel(values[names.indexOf(name)] ?? ''),
            )
        }
    }
    return warning
}
