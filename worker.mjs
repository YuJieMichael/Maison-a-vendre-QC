const canonicalOrigin = 'https://maisonavendreqc.ca';
const redirectedHosts = new Set([
  'proprieteenvente.ca',
  'www.proprieteenvente.ca',
  'www.maisonavendreqc.ca',
]);

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (redirectedHosts.has(url.hostname) || (url.hostname === 'maisonavendreqc.ca' && url.protocol === 'http:')) {
      return Response.redirect(`${canonicalOrigin}${url.pathname}${url.search}`, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
