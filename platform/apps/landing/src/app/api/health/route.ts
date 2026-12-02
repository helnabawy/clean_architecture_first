/** Liveness probe for the container health check; needs no tenant and no CMS. */
export function GET() {
  return Response.json({ ok: true })
}
