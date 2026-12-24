/** Sections that admins and teachers build for the main home page and the parents' home. */
import { http } from './http.js'

/** Moves a section one step up (-1) or down (1) among the sections that appear in the same place. */
export const moveSection = (id, step) => http.post(`/sections/${id}/move`, { step })
