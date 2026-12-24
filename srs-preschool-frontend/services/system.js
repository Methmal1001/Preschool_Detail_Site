import { store } from './mock/store.js'

/** Site-wide documents and maintenance, for administrators. */
export const systemApi = {
  saveSettings: data => store.saveDocument('settings', data),
  saveContent: data => store.saveDocument('content', data),
  resetDemo: () => store.reset()
}
