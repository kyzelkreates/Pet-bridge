/**
 * PetBridge — auth.js  v27
 * ═══════════════════════════════════════════════════════════════════
 *
 * SUPABASE-ONLY AUTHENTICATION
 * Zero localStorage auth. Zero fake sessions. Zero hardcoded passwords.
 *
 * Provides:
 *   getCurrentUser()          → Supabase user object or null
 *   getCurrentProfile()       → profiles row or null
 *   getRole()                 → 'admin'|'staff'|'user'|'guest'
 *   isAdmin()                 → boolean
 *   isStaff()                 → boolean
 *   signOut()                 → logs out + redirects
 *   onAuthReady(fn)           → deferred callback once auth resolves
 *   refreshProfile()          → force-fetch profile from Supabase
 *
 * LOAD ORDER: config.js → supabase SDK → auth.js → auth_guard.js → app.js
 * ═══════════════════════════════════════════════════════════════════
 */

;(function (global) {
  'use strict';

  /* ─── SUPABASE CLIENT ─────────────────────────────────────────── */
  function _sb() {
    // Always prefer the canonical client from data.js (same storageKey)
    if (global.PetBridgeData && global.PetBridgeData.supabase) {
      // Cache it so we reuse the same instance
      if (!global._ac_supabase_client) global._ac_supabase_client = global.PetBridgeData.supabase;
      return global.PetBridgeData.supabase;
    }
    if (global._ac_supabase_client) return global._ac_supabase_client;
    if (!global.supabase) { console.warn('[auth] Supabase SDK not loaded'); return null; }
    var url = global.SUPABASE_URL;
    var key = global.SUPABASE_ANON_KEY;
    if (!url || !key) { console.warn('[auth] Missing Supabase credentials'); return null; }
    console.warn('[auth] Creating fallback client — data.js may not have loaded yet');
    global._ac_supabase_client = global.supabase.createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'ac_supabase_auth' }
    });
    return global._ac_supabase_client;
  }

  /* ─── STATE ──────────────────────────────────────────────────── */
  var _state = {
    ready:      false,
    session:    null,
    user:       null,
    profile:    null,
    role:       'guest',
    callbacks:  []
  };

  /* ─── PROFILE FETCH ──────────────────────────────────────────── */
  async function _fetchProfile(uid) {
    var client = _sb();
    if (!client || !uid) return null;
    try {
      var r = await client
        .from('profiles')
        .select('id, email, full_name, role, suspended, onboarding_completed, organisation_id, avatar_url, created_at, updated_at')
        .eq('id', uid)
        .single();
      return r.data || null;
    } catch(e) {
      console.warn('[auth] fetchProfile error:', e.message);
      return null;
    }
  }

  /* ─── ROLE RESOLUTION ────────────────────────────────────────── */
  function _resolveRole(profile) {
    if (!profile) return 'guest';
    var r = (profile.role || 'user').toLowerCase();
    // Keep super_admin as-is — isAdmin() explicitly handles it
    return r; // super_admin | admin | staff | therapist | organisation | user | guest
  }

  /* ─── FINALIZE AUTH STATE ────────────────────────────────────── */
  function _finalize(session, profile) {
    _state.ready   = true;
    console.log('[auth.js] _finalize — session:', session ? 'YES uid='+session.user.id : 'NONE',
                '| profile:', profile ? profile.email : 'NULL',
                '| role:', (profile && profile.role) || 'guest');
    _state.session = session;
    _state.user    = session ? session.user : null;
    _state.profile = profile;
    _state.role    = _resolveRole(profile);

    // Expose globally (read by auth_guard + app.js)
    global.currentSupabaseUser = _state.user ? {
      id:       _state.user.id,
      email:    profile ? profile.email : _state.user.email,
      name:     profile ? profile.full_name : '',
      role:     _state.role,
      profile:  profile
    } : null;

    // Update UI elements
    _updateNav();

    // Flush deferred callbacks
    _state.callbacks.forEach(function(fn) {
      try { fn(_state.user, _state.profile); } catch(e) {}
    });
    _state.callbacks = [];

    console.log('[auth] Ready | role:', _state.role, '| user:', _state.user ? _state.user.email : 'guest');
  }

  /* ─── NAV UI UPDATE ──────────────────────────────────────────── */
  function _updateNav() {
    var loggedIn = !!_state.session;
    var isAdm    = _state.role === 'admin';

    // Sign in / sign out
    var siEl = document.getElementById('navSignIn');
    var soEl = document.getElementById('mmSignOut');
    var adEl = document.getElementById('navAdmin');
    var naEl = document.getElementById('navUserName');

    if (siEl) siEl.style.display = loggedIn ? 'none' : '';
    if (soEl) soEl.style.display = loggedIn ? '' : 'none';
    if (adEl) adEl.style.display = isAdm ? '' : 'none';
    if (naEl && _state.profile) naEl.textContent = _state.profile.full_name || '';

    // data-auth attributes
    document.querySelectorAll('[data-auth]').forEach(function(el) {
      var req = el.getAttribute('data-auth');
      var show = false;
      if (req === 'guest')      show = !loggedIn;
      else if (req === 'user')  show = loggedIn;
      else if (req === 'admin') show = isAdm;
      el.style.display = show ? '' : 'none';
    });
  }

  /* ─── INIT ───────────────────────────────────────────────────── */
  async function _init() {
    var client = _sb();
    if (!client) {
      _finalize(null, null);
      return;
    }

    // Attempt to get existing session
    var r;
    try {
      r = await client.auth.getSession();
    } catch(e) {
      console.warn('[auth] getSession error:', e);
      _finalize(null, null);
      return;
    }

    var session = r && r.data && r.data.session;
    if (!session) {
      _finalize(null, null);
      return;
    }

    // Check suspended
    var profile = await _fetchProfile(session.user.id);
    if (profile && profile.suspended) {
      console.warn('[auth] Account suspended');
      await client.auth.signOut();
      _finalize(null, null);
      if (global.showToast) global.showToast('Account suspended. Contact support.', 'error');
      return;
    }

    _finalize(session, profile);

    // Listen for changes
    client.auth.onAuthStateChange(async function(event, newSession) {
      console.log('[auth] State change:', event);

      if (event === 'SIGNED_OUT' || !newSession) {
        _finalize(null, null);
        if (global.showScreen) global.showScreen('portal_signin');
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        var newProfile = await _fetchProfile(newSession.user.id);
        _finalize(newSession, newProfile);
      }
    });
  }

  /* ─── PUBLIC API ─────────────────────────────────────────────── */

  function getCurrentUser()    { return _state.user; }
  function getCurrentProfile() { return _state.profile; }
  function getRole()           { return _state.role; }
  function isAdmin()           { return _state.role === 'admin' || _state.role === 'super_admin'; }
  function isStaff()           { return _state.role === 'admin' || _state.role === 'super_admin' || _state.role === 'staff'; }
  function isAuthenticated()   { return !!_state.session; }
  function isReady()           { return _state.ready; }

  function onAuthReady(fn) {
    if (_state.ready) {
      try { fn(_state.user, _state.profile); } catch(e) {}
      return;
    }
    _state.callbacks.push(fn);
  }

  async function refreshProfile() {
    if (!_state.user) return null;
    _state.profile = await _fetchProfile(_state.user.id);
    _state.role    = _resolveRole(_state.profile);
    global.currentSupabaseUser = _state.user ? {
      id: _state.user.id, email: _state.profile ? _state.profile.email : _state.user.email,
      name: _state.profile ? _state.profile.full_name : '', role: _state.role, profile: _state.profile
    } : null;
    return _state.profile;
  }

  async function signOut() {
    var client = _sb();
    if (client) await client.auth.signOut().catch(function(){});
    _finalize(null, null);
    if (global.showScreen)  global.showScreen('portal_signin');
    if (global.showToast)   global.showToast('Signed out', 'info');
  }

  // Legacy compat — used in inline onclick handlers
  global.getCurrentUser    = getCurrentUser;
  global.isAdminLoggedIn   = isAdmin;
  global.doAdminLogout     = signOut;

  /* ─── EXPOSE ─────────────────────────────────────────────────── */
  global.AC_AUTH = {
    init:            _init,
    supabase:        _sb,
    getCurrentUser:  getCurrentUser,
    getProfile:      getCurrentProfile,
    getRole:         getRole,
    isAdmin:         isAdmin,
    isStaff:         isStaff,
    isAuthenticated: isAuthenticated,
    isReady:         isReady,
    onAuthReady:     onAuthReady,
    refreshProfile:  refreshProfile,
    signOut:         signOut
  };

  // Legacy: PetBridgeAuth namespace
  global.PetBridgeAuth = global.AC_AUTH;

  /* ─── BOOT ───────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _init, { once: true });
  } else {
    _init();
  }

  console.log('[auth.js v27] loaded ✓ — storageKey: ac_supabase_auth');

}(window));
