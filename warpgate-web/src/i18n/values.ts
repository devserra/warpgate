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
