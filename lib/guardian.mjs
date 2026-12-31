// Security signals contain only approved labels, never request data.
const services = new Set(['guestbook','subscribers','author-help','probe']);
const events = new Set(['honeypot','login-failed','rate-limited','origin-rejected','oversize-request','legacy-probe']);
export function signal(service, event) {
  if (services.has(service) && events.has(event)) console.warn(JSON.stringify({component:'guardian',service,event}));
}
