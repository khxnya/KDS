const assert = require('node:assert/strict');
const { publicConfig } = require('../scripts/public-config.cjs');
const settings = {
  supabaseUrl: 'https://db.example.invalid',
  supabaseAnonKey: 'sb_publishable_fixture',
  enquiryEndpoint: 'https://db.example.invalid/functions/v1/contact-submit'
};
const source = config => 'window.KDS_CONFIG = ' + JSON.stringify(config) + ';';
assert.match(publicConfig(source(settings)), /sb_publishable_fixture/);
assert.doesNotMatch(publicConfig(source({ ...settings, web3FormsAccessKey: 'omit-me' })), /omit-me/);
for (const extra of [{ supabaseUrl: '' }, { enquiryEndpoint: 'http://example.test' },
  { supabaseAnonKey: 'sb_secret_fixture' }, { supabaseAnonKey: 'a.' + Buffer.from('{"role":"service_role"}').toString('base64url') + '.b' },
  { enquiryEndpoint: 'https://example.test?token=fixture' }, { password: 'fixture' }]) {
  assert.throws(() => publicConfig(source({ ...settings, ...extra })));
}
assert.throws(() => publicConfig(source(settings) + 'doSomething();'));
console.log('PASS public build configuration accepts only explicit browser settings');
