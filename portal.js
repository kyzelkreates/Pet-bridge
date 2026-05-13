/**
 * PetBridge — portal.js  v27
 * ═══════════════════════════════════════════════════════════════════
 *
 * UNIFIED AUTH PORTAL — Clean Supabase-Only Version
 *
 * Handles all sign-in / sign-up / password reset flows for:
 *   - Users   (portal_signin)
 *   - Admin   (portal_admin)
 *   - Enterprise / Organisation (portal_enterprise)
 *   - First-time Admin Bootstrap (admin_bootstrap)
 *
 * Saved account slots use encoded localStorage — no passwords in plain text.
 * Supabase manages all real auth sessions.
 *
 * ═══════════════════════════════════════════════════════════════════
 */

;(function (W) {
  'use strict';

  /* ─── CONSTANTS ─────────────────────────────────────────────── */
  var KEY_USERS = 'ac_saved_users_v2';
  var KEY_ADMIN = 'ac_saved_admin_v2';
  var KEY_ENT   = 'ac_saved_ent_v2';

  /* ─── SUPABASE ──────────────────────────────────────────────── */
  function sb() {
    // Canonical client priority (all use same storageKey: 'ac_supabase_auth')
    if (W.PetBridgeData && W.PetBridgeData.supabase) return W.PetBridgeData.supabase;
    if (W._ac_supabase_client) return W._ac_supabase_client;
    // Last resort: create one (should not happen in normal load order)
    if (W.supabase && W.SUPABASE_URL && W.SUPABASE_ANON_KEY) {
      console.warn('[portal] Creating fallback Supabase client — check load order');
      W._ac_supabase_client = W.supabase.createClient(W.SUPABASE_URL, W.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ac_supabase_auth' }
      });
      return W._ac_supabase_client;
    }
    console.error('[portal] No Supabase client available');
    return null;
  }

  /* ─── ENCODE / DECODE ───────────────────────────────────────── */
  function enc(s) { try { return btoa(unescape(encodeURIComponent(s))); } catch(e){return '';} }
  function dec(s) { try { return decodeURIComponent(escape(atob(s))); } catch(e){return '';} }

  /* ─── SAVED SLOTS ───────────────────────────────────────────── */
  function lsGet(k) { try { return JSON.parse(dec(localStorage.getItem(k)||'')); } catch(e){return null;} }
  function lsSet(k,v){ try { localStorage.setItem(k, enc(JSON.stringify(v))); } catch(e){} }

  // User slots
  function usersGet()       { return lsGet(KEY_USERS) || []; }
  function userSave(e,p,n)  {
    var list = usersGet().filter(function(s){return s.e!==e;});
    list.unshift({e:e, p:enc(p), n:n||e.split('@')[0], t:Date.now()});
    if (list.length > 5) list = list.slice(0,5);
    lsSet(KEY_USERS, list);
  }
  function userDel(e)       { lsSet(KEY_USERS, usersGet().filter(function(s){return s.e!==e;})); }

  // Admin slot (single)
  function adminGet()      { return lsGet(KEY_ADMIN); }
  function adminSave(e,p)  { lsSet(KEY_ADMIN, {e:e, p:enc(p), t:Date.now()}); }
  function adminClear()    { localStorage.removeItem(KEY_ADMIN); }

  // Enterprise slots (max 3)
  function entGet()          { return lsGet(KEY_ENT) || []; }
  function entSave(e,p,org)  {
    var list = entGet().filter(function(s){return s.e!==e;});
    if (list.length >= 3) list.pop();
    list.unshift({e:e, p:enc(p), org:org||'Enterprise', t:Date.now()});
    lsSet(KEY_ENT, list);
  }
  function entDel(e) { lsSet(KEY_ENT, entGet().filter(function(s){return s.e!==e;})); }

  /* ─── DOM HELPERS ───────────────────────────────────────────── */
  function $$(id)       { return document.getElementById(id); }
  function val(id)      { var el=$$(id); return el ? el.value.trim() : ''; }
  function setVal(id,v) { var el=$$(id); if(el) el.value = v; }
  function chk(id)      { var el=$$(id); return el ? el.checked : false; }
  function err(id, msg) {
    var el=$$(id);
    if (!el) return;
    el.textContent = msg;
    el.style.display = msg ? 'block' : 'none';
    el.style.color = '#ff6b6b';
  }
  function busy(id, on, label) {
    var el=$$(id);
    if (!el) return;
    el.disabled = on;
    if (label) el.textContent = on ? 'Please wait…' : label;
  }

  /* ─── ERROR MESSAGES ────────────────────────────────────────── */
  function _authErr(msg) {
    if (!msg) return 'Something went wrong. Please try again.';
    msg = msg.toLowerCase();
    if (msg.includes('invalid login') || msg.includes('invalid_credentials') || msg.includes('invalid email or password')) return 'Incorrect email or password.';
    if (msg.includes('email not confirmed'))  return 'Please verify your email address first.';
    if (msg.includes('user already registered') || msg.includes('already registered')) return 'Email already in use — try signing in.';
    if (msg.includes('rate limit') || msg.includes('too many'))  return 'Too many attempts. Please wait a moment.';
    if (msg.includes('suspended')) return 'Account suspended. Contact support.';
    if (msg.includes('network'))   return 'Network error. Check your connection.';
    if (msg.includes('password should be at least')) return 'Password must be at least 8 characters.';
    return msg.charAt(0).toUpperCase() + msg.slice(1);
  }

  /* ─── REDIRECT AFTER AUTH ───────────────────────────────────── */
  function _redirect(profile) {
    var role = (profile && profile.role) || 'user';
    console.log('[portal:redirect] Routing for role:', role);

    var target;
    if (role === 'admin' || role === 'super_admin') target = 'admin';
    else if (role === 'staff')                      target = 'admin';
    else if (role === 'organisation')               target = 'organisation';
    else if (role === 'therapist')                  target = 'therapy';
    else {
      if (profile && !profile.onboarding_completed) target = 'onboarding';
      else target = 'dashboard';
    }

    var _navigate = function() {
      // Sync guard state so isAuthenticated() returns true immediately
      if (W.AC_AUTH_GUARD && W.AC_AUTH_GUARD.refreshFromAuth) {
        W.AC_AUTH_GUARD.refreshFromAuth();
      }
      console.log('[portal:redirect] Navigating to:', target,
        '| guard authenticated:', W.AC_AUTH_GUARD ? W.AC_AUTH_GUARD.isAuthenticated() : 'N/A');
      if (W.showScreen) W.showScreen(target);
      if (W.showToast)  W.showToast('Welcome back! 👋', 'success');
    };

    // If AC_AUTH.refreshProfile is available, await it then navigate
    if (W.AC_AUTH && W.AC_AUTH.refreshProfile) {
      W.AC_AUTH.refreshProfile().then(function() {
        console.log('[portal:redirect] Profile refreshed — role from AC_AUTH:', W.AC_AUTH.getRole());
        _navigate();
      }).catch(function(e) {
        console.warn('[portal:redirect] refreshProfile error:', e);
        _navigate(); // navigate anyway with profile data we have
      });
    } else {
      _navigate();
    }
  }

  /* ─── RENDER SAVED SLOTS ────────────────────────────────────── */
  function renderUserSlots() {
    var el = $$('savedUsersList'); if (!el) return;
    var users = usersGet();
    if (!users.length) { el.innerHTML = '<p class="slot-empty">No saved accounts</p>'; return; }
    el.innerHTML = users.map(function(s) {
      var n = s.n || s.e.split('@')[0];
      return '<div class="saved-slot" onclick="portalAutoSignIn(\''+s.e+'\')">' +
        '<div class="slot-av">'+n.charAt(0).toUpperCase()+'</div>' +
        '<div class="slot-info"><strong>'+n+'</strong><span>'+s.e+'</span></div>' +
        '<button class="slot-del" onclick="event.stopPropagation();portalDelUser(\''+s.e+'\')">✕</button>' +
        '</div>';
    }).join('');
    el.style.display = '';
  }

  function renderAdminSlot() {
    var el = $$('portalAdminSlot'); if (!el) return;
    var s = adminGet();
    if (!s) { el.style.display='none'; return; }
    el.innerHTML = '<div class="saved-slot" style="border-color:rgba(212,175,55,0.3)" onclick="portalAutoAdminSignIn()">' +
      '<div class="slot-av" style="background:linear-gradient(135deg,#D4AF37,#b8860b)">A</div>' +
      '<div class="slot-info"><strong>Admin Account</strong><span>'+s.e+'</span></div>' +
      '<button class="slot-del" onclick="event.stopPropagation();portalClearAdmin()">✕</button>' +
      '</div>';
    el.style.display = '';
  }

  function renderEntSlots() {
    var el = $$('portalEntSlots'); if (!el) return;
    var list = entGet();
    if (!list.length) { el.style.display='none'; return; }
    el.innerHTML = list.map(function(s) {
      return '<div class="saved-slot" onclick="portalAutoEntSignIn(\''+s.e+'\')">' +
        '<div class="slot-av" style="background:linear-gradient(135deg,#6c63ff,#3d35b5)">🏢</div>' +
        '<div class="slot-info"><strong>'+s.org+'</strong><span>'+s.e+'</span></div>' +
        '<button class="slot-del" onclick="event.stopPropagation();portalDelEnt(\''+s.e+'\')">✕</button>' +
        '</div>';
    }).join('');
    el.style.display = '';
  }

  /* ─── AUTO-LOAD SAVED CREDS ─────────────────────────────────── */
  W.portalAutoSignIn = function(email) {
    var s = usersGet().find(function(x){return x.e===email;});
    if (!s) return;
    setVal('puEmail', s.e);
    setVal('puPass',  dec(s.p));
    W.portalUserSignIn();
  };
  W.portalDelUser = function(email) { userDel(email); renderUserSlots(); };

  W.portalAutoAdminSignIn = function() {
    var s = adminGet(); if (!s) return;
    setVal('padEmail', s.e);
    setVal('padPass',  dec(s.p));
    W.portalAdminSignIn();
  };
  W.portalClearAdmin = function() { adminClear(); renderAdminSlot(); };

  W.portalAutoEntSignIn = function(email) {
    var s = entGet().find(function(x){return x.e===email;}); if (!s) return;
    setVal('pelEmail', s.e);
    setVal('pelPass',  dec(s.p));
    W.portalEntSignIn();
  };
  W.portalDelEnt = function(email) { entDel(email); renderEntSlots(); };

  /* ─── TAB SWITCHER ──────────────────────────────────────────── */
  W.portalTab = function(group, tab) {
    document.querySelectorAll('[data-tab-group="'+group+'"]').forEach(function(el){
      el.classList.toggle('active', el.getAttribute('data-tab') === tab);
    });
    document.querySelectorAll('[data-tab-content="'+group+'"]').forEach(function(el){
      el.style.display = el.getAttribute('data-tab-id') === tab ? '' : 'none';
    });
  };

  W.entPortalTab = function(tab) {
    ['login','create','join'].forEach(function(t) {
      var el = $$('entPortal_'+t); if(el) el.style.display = (t===tab)?'':'none';
      var btn = $$('entPortalTab'+t.charAt(0).toUpperCase()+t.slice(1));
      if(btn) btn.classList.toggle('active', t===tab);
    });
  };

  /* ─────────────────────────────────────────────────────────────
     USER SIGN IN
     ──────────────────────────────────────────────────────────── */
  W.portalUserSignIn = async function() {
    var email = val('puEmail'), pass = val('puPass'), save = chk('puSave');
    err('portalUserError', '');
    if (!email || !pass) { err('portalUserError', 'Email and password are required.'); return; }
    console.log('[portal:signin] Attempting sign in for:', email);
    busy('puBtn', true, 'Sign In');
    var client = sb();
    if (!client) {
      console.error('[portal:signin] No Supabase client');
      err('portalUserError', 'System not ready — please refresh the page.');
      busy('puBtn', false, 'Sign In');
      return;
    }
    try {
      console.log('[portal:signin] Calling signInWithPassword...');
      var r = await client.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: pass });
      console.log('[portal:signin] Auth response:', r.error ? 'ERROR: '+r.error.message : 'OK, uid='+r.data.user.id);
      if (r.error) throw r.error;

      var uid = r.data.user.id;
      console.log('[portal:signin] Fetching profile for uid:', uid);
      var pr = await client.from('profiles').select('*').eq('id', uid).single();
      console.log('[portal:signin] Profile fetch:', pr.error ? 'ERROR: '+pr.error.message : 'OK, role='+( pr.data && pr.data.role));

      var profile = pr.data || { id: uid, email: email, role: 'user' };
      if (pr.error) console.warn('[portal:signin] Profile not found — using default user role');

      if (profile.suspended) {
        console.warn('[portal:signin] Account suspended');
        await client.auth.signOut();
        throw new Error('suspended');
      }
      if (save) userSave(email, pass, profile.full_name);
      renderUserSlots();
      console.log('[portal:signin] Success — redirecting, role:', profile.role);
      _redirect(profile);
    } catch(e) {
      console.error('[portal:signin] Error:', e.message || e);
      err('portalUserError', _authErr(e.message || ''));
    } finally { busy('puBtn', false, 'Sign In'); }
  };

  /* ─────────────────────────────────────────────────────────────
     USER SIGN UP
     ──────────────────────────────────────────────────────────── */
  W.portalUserSignUp = async function() {
    var name  = val('puRegName'), email = val('puRegEmail');
    var pass  = val('puRegPass'), pass2 = val('puRegPass2');
    err('portalSignupError', '');
    if (!name||!email||!pass) { err('portalSignupError','All fields required.'); return; }
    if (pass.length < 8)      { err('portalSignupError','Password must be at least 8 characters.'); return; }
    if (pass !== pass2)       { err('portalSignupError','Passwords do not match.'); return; }
    busy('puRegBtn', true, 'Create Account');
    var client = sb();
    if (!client) { err('portalSignupError','System not ready.'); busy('puRegBtn',false,'Create Account'); return; }
    try {
      var r = await client.auth.signUp({email:email, password:pass, options:{data:{full_name:name}}});
      if (r.error) throw r.error;
      // Auto sign-in
      var si = await client.auth.signInWithPassword({email:email, password:pass});
      if (si.error) throw si.error;
      var pr = await client.from('profiles').select('*').eq('id', si.data.user.id).single();
      userSave(email, pass, name);
      renderUserSlots();
      _redirect(pr.data || {email:email, full_name:name});
      if (W.showToast) W.showToast('Account created — welcome to PetBridge! 🎉', 'success');
    } catch(e) {
      err('portalSignupError', _authErr(e.message || ''));
    } finally { busy('puRegBtn',false,'Create Account'); }
  };

  /* ─────────────────────────────────────────────────────────────
     FORGOT PASSWORD
     ──────────────────────────────────────────────────────────── */
  W.portalForgotPassword = async function() {
    var email = val('puEmail') || val('padEmail') || val('pelEmail') || val('forgotEmail') || '';
    if (!email) { if(W.showToast) W.showToast('Enter your email address first.', 'error'); return; }
    var client = sb();
    if (!client) return;
    try {
      await client.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + window.location.pathname + '?screen=reset-password'
      });
      if (W.showToast) W.showToast('Reset link sent — check your inbox 📬', 'success');
    } catch(e) {
      if (W.showToast) W.showToast('Could not send reset email: '+e.message, 'error');
    }
  };

  /* ─────────────────────────────────────────────────────────────
     ADMIN SIGN IN
     ──────────────────────────────────────────────────────────── */
  W.portalAdminSignIn = async function() {
    var email = val('padEmail'), pass = val('padPass'), save = chk('padSave');
    err('portalAdminError', '');
    if (!email||!pass) { err('portalAdminError','Email and password required.'); return; }
    console.log('[portal:admin-signin] Attempting admin sign in for:', email);
    busy('padBtn', true, 'Access Admin Dashboard');
    var client = sb();
    if (!client) {
      console.error('[portal:admin-signin] No Supabase client');
      err('portalAdminError','System not ready — refresh the page.');
      busy('padBtn',false,'Access Admin Dashboard');
      return;
    }
    try {
      console.log('[portal:admin-signin] Calling signInWithPassword...');
      var r = await client.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: pass });
      console.log('[portal:admin-signin] Auth response:', r.error ? 'ERROR: '+r.error.message : 'OK uid='+r.data.user.id);
      if (r.error) throw r.error;

      var uid = r.data.user.id;
      console.log('[portal:admin-signin] Fetching profile for uid:', uid);
      var pr = await client.from('profiles').select('id,role,full_name,email,suspended').eq('id', uid).single();
      console.log('[portal:admin-signin] Profile:', pr.error ? 'ERROR: '+pr.error.message : JSON.stringify(pr.data));

      var profile = pr.data || {};
      var role = (profile.role || '').toLowerCase();
      console.log('[portal:admin-signin] Role detected:', role);

      if (role !== 'admin' && role !== 'super_admin' && role !== 'staff') {
        console.warn('[portal:admin-signin] Access denied — role is:', role);
        await client.auth.signOut();
        throw new Error('This account does not have admin access. Use the standard sign-in instead.');
      }
      if (profile.suspended) {
        console.warn('[portal:admin-signin] Account suspended');
        await client.auth.signOut();
        throw new Error('Account suspended. Contact support.');
      }
      if (save || !adminGet()) adminSave(email, pass);
      renderAdminSlot();
      console.log('[portal:admin-signin] Access granted — redirecting to admin dashboard');
      _redirect(profile);
    } catch(e) {
      console.error('[portal:admin-signin] Error:', e.message || e);
      err('portalAdminError', _authErr(e.message || ''));
    } finally { busy('padBtn',false,'Access Admin Dashboard'); }
  };

  /* ─────────────────────────────────────────────────────────────
     ADMIN BOOTSTRAP — First-time super admin creation
     ──────────────────────────────────────────────────────────── */
  W.portalBootstrapAdmin = async function() {
    var name       = val('pbName'),  email = val('pbEmail');
    var pass       = val('pbPass'),  pass2 = val('pbPass2');
    var secretKey  = val('pbSecretKey');
    err('portalBootstrapError', '');

    if (!name||!email||!pass||!secretKey) { err('portalBootstrapError','All fields are required.'); return; }
    if (pass.length < 10) { err('portalBootstrapError','Admin password must be at least 10 characters.'); return; }
    if (pass !== pass2)   { err('portalBootstrapError','Passwords do not match.'); return; }

    // Bootstrap key validation
    var validKey = (W.AC_CONFIG && W.AC_CONFIG.BOOTSTRAP_KEY) || 'PETBRIDGE-BOOTSTRAP-2026';
    if (secretKey !== validKey) { err('portalBootstrapError','Invalid bootstrap key.'); return; }

    busy('pbBtn', true, 'Create Admin Account');
    var client = sb();
    if (!client) { err('portalBootstrapError','System not ready.'); busy('pbBtn',false,'Create Admin Account'); return; }
    try {
      // Server-side double check — no admin must exist
      var check = await client.from('profiles').select('id',{count:'exact',head:true}).in('role',['admin','super_admin']);
      if ((check.count||0) > 0) {
        err('portalBootstrapError','An admin account already exists. Use Admin Sign In.');
        busy('pbBtn',false,'Create Admin Account');
        return;
      }
      // Create account
      var r = await client.auth.signUp({email:email, password:pass, options:{data:{full_name:name}}});
      if (r.error && !r.error.message.includes('already registered')) throw r.error;
      // Sign in
      var si = await client.auth.signInWithPassword({email:email, password:pass});
      if (si.error) throw si.error;
      var uid = si.data.user.id;
      // Promote to super_admin
      var upd = await client.from('profiles').update({
        role: 'super_admin',
        full_name: name,
        onboarding_completed: true
      }).eq('id', uid);
      if (upd.error) throw upd.error;
      adminSave(email, pass);
      renderAdminSlot();
      if (W.showToast) W.showToast('Super Admin created successfully! ✅', 'success');
      if (W.showScreen) W.showScreen('admin');
    } catch(e) {
      err('portalBootstrapError', _authErr(e.message || ''));
    } finally { busy('pbBtn',false,'Create Admin Account'); }
  };

  /* ─────────────────────────────────────────────────────────────
     ENTERPRISE SIGN IN
     ──────────────────────────────────────────────────────────── */
  W.portalEntSignIn = async function() {
    var email = val('pelEmail'), pass = val('pelPass'), save = chk('pelSave');
    err('portalEntLoginError', '');
    if (!email||!pass) { err('portalEntLoginError','Email and password required.'); return; }
    busy('pelBtn', true, 'Sign In');
    var client = sb();
    if (!client) { err('portalEntLoginError','System not ready.'); busy('pelBtn',false,'Sign In'); return; }
    try {
      var r = await client.auth.signInWithPassword({email:email, password:pass});
      if (r.error) throw r.error;
      var pr = await client.from('profiles').select('*,organizations(name)').eq('id',r.data.user.id).single();
      var profile = pr.data || {};
      var role = profile.role || '';
      if (role !== 'organisation' && role !== 'admin' && role !== 'super_admin') {
        await client.auth.signOut();
        throw new Error('This account does not have Enterprise access.');
      }
      if (save) {
        var orgName = (profile.organizations && profile.organizations.name) || 'Enterprise';
        entSave(email, pass, orgName);
        renderEntSlots();
      }
      _redirect(profile);
    } catch(e) {
      err('portalEntLoginError', _authErr(e.message||''));
    } finally { busy('pelBtn',false,'Sign In'); }
  };

  /* ─────────────────────────────────────────────────────────────
     ENTERPRISE CREATE
     ──────────────────────────────────────────────────────────── */
  W.portalEntCreate = async function() {
    var name    = val('pecName'),    email   = val('pecEmail');
    var pass    = val('pecPass'),    orgName = val('pecOrgName');
    var orgType = val('pecOrgType') || 'corporate';
    err('portalEntCreateError', '');
    if (!email||!pass||!orgName) { err('portalEntCreateError','Email, password and organisation name required.'); return; }
    if (pass.length < 8) { err('portalEntCreateError','Password must be at least 8 characters.'); return; }
    busy('pecBtn', true, 'Create Organisation');
    var client = sb();
    if (!client) { err('portalEntCreateError','System not ready.'); busy('pecBtn',false,'Create Organisation'); return; }
    try {
      var r = await client.auth.signUp({email:email, password:pass, options:{data:{full_name:name}}});
      if (r.error && !r.error.message.includes('already registered')) throw r.error;
      var si = await client.auth.signInWithPassword({email:email, password:pass});
      if (si.error) throw si.error;
      var uid = si.data.user.id;
      var code = 'AC-'+Math.random().toString(36).slice(2,6).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
      var orgRes = await client.from('organizations').insert({
        name:orgName, org_type:orgType, org_code:code,
        contact_email:email, contact_name:name, max_seats:50
      }).select().single();
      if (orgRes.error) throw orgRes.error;
      await client.from('profiles').update({role:'organisation', organisation_id:orgRes.data.id, full_name:name}).eq('id',uid);
      entSave(email, pass, orgName);
      renderEntSlots();
      if (W.showToast) W.showToast('Organisation created! Join code: '+code, 'success');
      if (W.showScreen) W.showScreen('organisation');
    } catch(e) {
      err('portalEntCreateError', _authErr(e.message||''));
    } finally { busy('pecBtn',false,'Create Organisation'); }
  };

  /* ─────────────────────────────────────────────────────────────
     ENTERPRISE JOIN WITH CODE
     ──────────────────────────────────────────────────────────── */
  W.portalEntJoin = async function() {
    var email = val('pejEmail'), pass = val('pejPass'), code = val('pejCode').toUpperCase();
    err('portalEntJoinError', '');
    if (!email||!pass||!code) { err('portalEntJoinError','All fields required.'); return; }
    busy('pejBtn', true, 'Join Organisation');
    var client = sb();
    if (!client) { err('portalEntJoinError','System not ready.'); busy('pejBtn',false,'Join Organisation'); return; }
    try {
      var orgRes = await client.from('organizations').select('*').eq('org_code',code).single();
      if (orgRes.error||!orgRes.data) throw new Error('Organisation code not found.');
      var org = orgRes.data;
      if (!org.is_active) throw new Error('Organisation is inactive. Contact your admin.');
      if ((org.used_seats||0) >= (org.max_seats||50)) throw new Error('Seat limit reached. Contact your admin.');
      // Sign up or sign in
      var r = await client.auth.signUp({email:email, password:pass});
      var uid;
      if (r.error && r.error.message.includes('already registered')) {
        var si = await client.auth.signInWithPassword({email:email, password:pass});
        if (si.error) throw si.error;
        uid = si.data.user.id;
      } else {
        if (r.error) throw r.error;
        var si2 = await client.auth.signInWithPassword({email:email, password:pass});
        uid = si2.error ? r.data.user.id : si2.data.user.id;
      }
      await client.from('profiles').update({organisation_id:org.id, role:'organisation'}).eq('id',uid);
      entSave(email, pass, org.name);
      renderEntSlots();
      if (W.showToast) W.showToast('Joined '+org.name+' successfully!', 'success');
      if (W.showScreen) W.showScreen('organisation');
    } catch(e) {
      err('portalEntJoinError', _authErr(e.message||''));
    } finally { busy('pejBtn',false,'Join Organisation'); }
  };

  /* ─────────────────────────────────────────────────────────────
     SIGN OUT
     ──────────────────────────────────────────────────────────── */
  W.portalSignOut = async function() {
    if (W.AC_AUTH) { await W.AC_AUTH.signOut(); return; }
    var client = sb();
    if (client) await client.auth.signOut().catch(function(){});
    if (W.showScreen) W.showScreen('portal_signin');
  };

  // Legacy compat
  W.doAdminLogout = W.portalSignOut;

  /* ─────────────────────────────────────────────────────────────
     BOOT
     ──────────────────────────────────────────────────────────── */
  function _boot() {
    renderUserSlots();
    renderAdminSlot();
    renderEntSlots();

    // Check if already authenticated → redirect
    if (W.AC_AUTH && W.AC_AUTH.isAuthenticated && W.AC_AUTH.isAuthenticated()) {
      var profile = W.AC_AUTH.getProfile();
      if (profile) { _redirect(profile); return; }
    }

    // Check Supabase session
    var client = sb();
    if (client) {
      client.auth.getSession().then(function(r) {
        var session = r.data && r.data.session;
        if (session && session.user) {
          client.from('profiles').select('*').eq('id', session.user.id).single().then(function(pr) {
            _redirect(pr.data || {role:'user'});
          }).catch(function(){
            if (W.showScreen) W.showScreen('portal_signin');
          });
        }
      }).catch(function(){});
    }

    // ESC closes admin/enterprise portals
    document.addEventListener('keydown', function(e) {
      if (e.key !== 'Escape') return;
      var active = document.querySelector('.screen.active');
      if (active && ['portal_admin','portal_enterprise','admin_bootstrap'].includes(active.id)) {
        if (W.showScreen) W.showScreen('portal_signin');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function(){setTimeout(_boot,200);}, {once:true});
  } else {
    setTimeout(_boot, 200);
  }

  console.log('[portal.js v27] loaded ✓');

}(window));
