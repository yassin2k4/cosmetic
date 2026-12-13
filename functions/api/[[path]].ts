type PagesContext = {
  request: Request
  env: { API_ORIGIN: string }
}

export async function onRequest({ request, env }: PagesContext): Promise<Response> {
  if (!env.API_ORIGIN) return Response.json({ message: 'The API origin is not configured.' }, { status: 503 })
  const incoming = new URL(request.url)
  const target = new URL(`${incoming.pathname}${incoming.search}`, env.API_ORIGIN)
  return fetch(new Request(target, request))
}
