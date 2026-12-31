const SUPABASE_URL = 'https://mdeelwztmnwrgvkuhtlr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_cjWSVroTHQaInEBMCcwkOQ_K4z619IJ';
window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storageKey: 'rr-passenger-auth' } });
