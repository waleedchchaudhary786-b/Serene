/** Whole days since 1970 in local time: the same number for everyone on the same calendar day. */
export const dayNumber = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) }
