import assert from 'node:assert/strict';
import { sendOwnerAlert } from '../supabase/functions/contact-submit/alert.mjs';

function fixture() {
  let state = 'pending';
  const db = { from() {
    let next, expected;
    const query = {
      update(value) { next = value.state; return this; },
      eq(field, value) { if (field === 'state') expected = value; return this; },
      select() { return this; },
      maybeSingle() {
        if (state !== expected) return { data: null };
        state = next; return { data: { submission_id: 'fixture' } };
      },
      then(resolve) { if (state === expected) state = next; resolve({ error: null }); }
    };
    return query;
  }};
  return { db, state: () => state };
}

const good = fixture();
let calls = 0;
const post = async (_url, request) => {
  calls++;
  assert.deepEqual(Object.keys(JSON.parse(request.body)).sort(), ['access_key','message','subject']);
  return Response.json({ success: true });
};
await sendOwnerAlert(good.db, 'fixture', '', post);
assert.equal(good.state(), 'pending');
await Promise.all([1,2].map(() => sendOwnerAlert(good.db, 'fixture', 'test', post)));
assert.equal(good.state(), 'provider_accepted');
assert.equal(calls, 1);
const failure = fixture();
await sendOwnerAlert(failure.db, 'fixture', 'test', async () => { throw Error('offline'); });
assert.equal(failure.state(), 'needs_review');
await sendOwnerAlert(failure.db, 'fixture', 'test', post);
assert.equal(calls, 1);
console.log('PASS owner email claim, failed delivery and concurrent retry fixtures');
