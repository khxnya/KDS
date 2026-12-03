// A claim is a conditional database UPDATE. Only its winner may call the provider.
export async function sendOwnerAlert(db, id, key, post = fetch) {
  if (!key) return;
  const alerts = () => db.from('kds_contact_alerts');
  const update = state => ({ state, updated_at: new Date().toISOString() });
  try {
    const claim = await alerts().update(update('sending')).eq('submission_id', id)
      .eq('state', 'pending').select('submission_id').maybeSingle();
    if (claim.error) throw Error('claim');
    if (!claim.data) return;
    let state = 'needs_review';
    try {
      const response = await post('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          access_key: key, subject: 'New Khanya Digital Studio enquiry',
          message: 'A new enquiry has been saved. Sign in to the KDS owner console to view it.'
        }),
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok && (await response.json()).success === true) state = 'provider_accepted';
    } catch { /* Unknown delivery outcome must be reconciled before retry. */ }
    const result = await alerts().update(update(state)).eq('submission_id', id).eq('state', 'sending');
    if (result.error || state === 'needs_review') throw Error('delivery');
  } catch {
    // The visitor's lead was already committed. Never log its contents or credentials.
    console.warn('KDS owner email alert requires administrator review.');
  }
}
