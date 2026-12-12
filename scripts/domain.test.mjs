import test from 'node:test';
import assert from 'node:assert/strict';
import {validateOrigin} from './domain.mjs';

test('canonical root and www origins are both supported',()=>{
  assert.equal(validateOrigin('https://Example.org/'),'https://example.org');
  assert.equal(validateOrigin('https://www.example.org'),'https://www.example.org');
  assert.equal(validateOrigin('https://árvíz.hu'),new URL('https://árvíz.hu').origin);
});
test('unsafe origins and non-root deployments are rejected',()=>{
  for(const value of [undefined, '', 'domain.tld', 'http://example.org', 'https://localhost',
    'https://127.0.0.1','https://foo.local','https://foo.example','https://-a.org',
    'https://example.org/path','https://example.org/../','https://example.org/?test',
    'https://example.org#fragment','https://user:pass@example.org',
    'https://example.org:8080', 'https://foo..org', 'https://*.example.org']) {
    assert.throws(()=>validateOrigin(value),/PUBLIC_ORIGIN/,value);
  }
});
