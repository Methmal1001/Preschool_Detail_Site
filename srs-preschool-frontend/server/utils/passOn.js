/** Passes a request on to the API, so the browser only ever talks to this website. */
export async function passOn(event) {
  // Behind another proxy, set NUXT_TRUST_PROXY=true so the API sees the address of the visitor.
  const trusted = process.env.NUXT_TRUST_PROXY === 'true'
  const headers = {
    'x-forwarded-for': getRequestIP(event, { xForwardedFor: trusted }) || '',
    'x-forwarded-proto': getRequestProtocol(event, { xForwardedProto: trusted })
  }
  try { return await proxyRequest(event, (process.env.NUXT_API_URL || 'http://localhost:5080') + event.path, { headers }) } catch {
    setResponseStatus(event, 503)
    return { message: 'The school system is not answering. Please try again in a moment.' }
  }
}
