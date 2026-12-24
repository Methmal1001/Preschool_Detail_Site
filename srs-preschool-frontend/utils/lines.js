/** Editors type simple lines such as "apple | ඇපල් | 🍎". This splits them into their parts. */
export const splitLines = lines => (lines || []).map(line => line.split('|').map(part => part.trim())).filter(parts => parts[0])
export const toWords = lines => splitLines(lines).map(([en, si = '', picture = '']) => ({ en, si, picture }))
export const formatMoney = amount => `Rs. ${Number(amount || 0).toLocaleString('en-LK')}`
