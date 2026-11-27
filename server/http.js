export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });

export const clientIp = request => (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
