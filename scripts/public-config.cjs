// Read the settings as literals. Build-time configuration is never executed.
const { parse } = require('acorn');

function publicConfig(source) {
  const body = parse(source, { ecmaVersion: 'latest' }).body;
  const expression = body[0]?.expression;
  const target = expression?.left;
  if (body.length !== 1 || expression?.operator !== '=' || target?.computed ||
      target?.object?.name !== 'window' || target?.property?.name !== 'KDS_CONFIG' ||
      expression.right.type !== 'ObjectExpression') {
    throw Error('Expected a single window.KDS_CONFIG object in config.js.');
  }
  const fields = ['supabaseUrl', 'supabaseAnonKey', 'enquiryEndpoint', 'web3FormsAccessKey'];
  const config = Object.create(null);
  for (const field of expression.right.properties) {
    const name = field.key?.name ?? field.key?.value;
    if (field.computed || !fields.includes(name) || Object.hasOwn(config, name) ||
        field.value?.type !== 'Literal' || typeof field.value.value !== 'string') {
      throw Error('Unexpected or repeated public configuration field.');
    }
    config[name] = field.value.value.trim();
  }
  for (const name of ['supabaseUrl', 'enquiryEndpoint']) {
    if (!config[name]) throw Error('Configure ' + name + ' before building a host package.');
    let url;
    try { url = new URL(config[name]); } catch { throw Error('Invalid URL in ' + name); }
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
      throw Error('Use a clean HTTPS URL for ' + name);
    }
  }
  const key = config.supabaseAnonKey || '';
  const parts = key.split('.');
  let legacyAnon = false;
  if (parts.length === 3 && parts.every(p => /^[A-Za-z0-9_-]+$/.test(p))) {
    try { legacyAnon = JSON.parse(Buffer.from(parts[1], 'base64url')).role === 'anon'; } catch {}
  }
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key) && !legacyAnon) {
    throw Error('Use a browser publishable key or legacy anon JWT for supabaseAnonKey.');
  }
  // The supported browser flow submits to the Edge Function only.
  delete config.web3FormsAccessKey;
  return 'window.KDS_CONFIG = ' + JSON.stringify(config, null, 2) + ';\n';
}
module.exports = { publicConfig };
