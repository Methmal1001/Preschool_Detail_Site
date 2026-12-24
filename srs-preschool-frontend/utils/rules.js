/** Each rule returns an error message, or an empty string when the value is fine. */
const empty = value => value === '' || value === null || value === undefined || value === false || (Array.isArray(value) && !value.length)

export const required = (message = 'Please fill this in.') => value => empty(typeof value === 'string' ? value.trim() : value) ? message : ''
export const email = () => value => !value || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Enter an email like name@example.com.'
export const phone = () => value => !value || (/^\+?[\d\s()-]+$/.test(value) && value.replace(/\D/g, '').length >= 9 && value.replace(/\D/g, '').length <= 15) ? '' : 'Enter a phone number with 9 to 15 digits.'
export const minLength = length => value => !value || value.trim().length >= length ? '' : `Use at least ${length} characters.`
export const strongPassword = () => value => !value || (value.length >= 8 && /[a-z]/i.test(value) && /\d/.test(value)) ? '' : 'Use at least 8 characters with a letter and a number.'
export const sameAs = (key, message) => (value, form) => value === form[key] ? '' : message
export const childAge = (min, max) => (value) => {
  if (!value) return ''
  const age = (Date.now() - new Date(value).getTime()) / 31557600000
  return age >= min && age <= max ? '' : `We welcome children aged ${min} to ${max}. Check the date of birth.`
}
export const webUrl = () => value => !value || /^(https?:\/\/|\/)\S+$/.test(value) ? '' : 'Enter a full link that starts with https://.'
