import { http } from './http.js'

/** Totals, charts and newest items for the office. The API leaves out what the role may not see. */
export const getDashboard = () => http.get('/dashboard')
