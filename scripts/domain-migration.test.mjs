import assert from 'node:assert/strict';
import {test} from 'node:test';
import worker from '../worker.mjs';

test('old domains and www preserve deep links and campaign queries on permanent redirects', async () => {
  for (const host of ['proprieteenvente.ca', 'www.proprieteenvente.ca', 'www.maisonavendreqc.ca']) {
    const response = await worker.fetch(new Request(`https://${host}/fr/proprietes/100024/?utm_source=google&x=a%2Fb`), {
      ASSETS: {fetch() { throw Error('Redirect must happen before asset handling'); }},
    });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), 'https://maisonavendreqc.ca/fr/proprietes/100024/?utm_source=google&x=a%2Fb');
  }
});

test('the new apex and Workers preview retain static asset responses', async () => {
  for (const host of ['maisonavendreqc.ca', 'propriete-en-vente.achat-vente-garderie.workers.dev']) {
    const request = new Request(`https://${host}/fr/`);
    const assetResponse = new Response('existing asset', {status: 200});
    const response = await worker.fetch(request, {ASSETS: {fetch(received) {
      assert.equal(received, request);
      return assetResponse;
    }}});
    assert.equal(response, assetResponse);
  }
});

test('HTTP on the canonical domain upgrades to HTTPS with its path and query', async () => {
  const response = await worker.fetch(new Request('http://maisonavendreqc.ca/zh/proprietes/100024/?source=qr'), {
    ASSETS: {fetch() { throw Error('HTTPS redirect must happen before asset handling'); }},
  });
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://maisonavendreqc.ca/zh/proprietes/100024/?source=qr');
});
