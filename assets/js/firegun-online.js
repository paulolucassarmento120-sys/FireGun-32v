/* FireGun 3D · salas online Duo/Squad via Supabase Realtime */
(function () {
  'use strict';
  var URL = 'https://gqoljiwxvuduwocmugcl.supabase.co';
  var KEY = 'sb_publishable_fDMCtsqotIwNofD8zsZljQ_7d0KZ5nD';
  var client = null, channel = null, invites = null, state = { code: '', mode: '', max: 0, members: [], ready: false, rankType: 'br' };
  var onChange = function () {}, onGame = function () {}, onInvite = function () {}, onStart = function () {};
  function profile() { try { return JSON.parse(localStorage.getItem('firegun_profile') || 'null'); } catch (e) { return null; } }
  function me() {
    var p = profile() || {};
    return { id: String(p.id || p.nome || Math.random().toString(36).slice(2)), nome: String(p.nome || 'Jogador'), avatar: p.avatar || '🦅' };
  }
  function makeCode() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }
  function ensureClient() {
    if (!window.supabase || !window.supabase.createClient) throw new Error('O módulo online não carregou. Recarregue o jogo.');
    client = client || window.supabase.createClient(URL, KEY, { realtime: { params: { eventsPerSecond: 20 } } });
    return client;
  }
  async function ensureInvites() {
    ensureClient();
    if (invites) return;
    invites = client.channel('firegun-invites');
    invites.on('broadcast', { event: 'invite' }, function (msg) { var p = msg && msg.payload; if (p && p.to === me().id) onInvite(p); });
    await new Promise(function (resolve, reject) { invites.subscribe(function (status) { if (status === 'SUBSCRIBED') resolve(); else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') reject(new Error('Não foi possível conectar aos convites online.')); }); });
  }
  function notify() { state.members = channel ? Object.values(channel.presenceState()).flat().map(function (x) { return x.player || x; }) : []; state.ready = state.members.length >= 2; onChange(JSON.parse(JSON.stringify(state))); }
  function normalizeMode(mode) {
    var value = String(mode == null ? '' : mode).trim().toLowerCase().replace(/[\s_-]+/g, '');
    return value === 'duo' ? 'duo' : value === 'squad' ? 'squad' : value === 'x1' ? 'x1' : value === 'x2' ? 'x2' : '';
  }
  function validMode(mode) { mode = normalizeMode(mode); return mode === 'duo' ? { max: 2, name: 'Duo' } : mode === 'squad' ? { max: 4, name: 'Squad' } : mode === 'x1' ? { max: 2, name: 'X1' } : mode === 'x2' ? { max: 4, name: 'X2' } : null; }
  async function connect(mode, code, rankType) {
    mode = normalizeMode(mode); var m = validMode(mode); if (!m) throw new Error('Modo online inválido.');
    if (channel) await leave();
    await ensureInvites();
    state = { code: code || makeCode(), mode: mode, max: m.max, members: [], ready: false, rankType: rankType === 'cs' ? 'cs' : 'br' };
    channel = client.channel('firegun-party-' + state.code, { config: { presence: { key: me().id } } });
    channel.on('presence', { event: 'sync' }, notify);
    channel.on('presence', { event: 'join' }, notify);
    channel.on('presence', { event: 'leave' }, notify);
    channel.on('broadcast', { event: 'game' }, function (msg) { if (msg && msg.payload) onGame(msg.payload); });
    channel.on('broadcast', { event: 'start' }, function (msg) { if (msg && msg.payload) onStart(msg.payload); });
    await new Promise(function (resolve, reject) { channel.subscribe(async function (status) { if (status === 'SUBSCRIBED') { var avatar = me(); avatar.visual = window.__FG_GET_VISUAL ? window.__FG_GET_VISUAL() : null; await channel.track({ player: avatar, mode: mode, rankType: state.rankType }); resolve(); } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') reject(new Error('Não foi possível entrar na sala online.')); }); });
    notify(); return state;
  }
  async function create(mode, rankType) { mode = normalizeMode(mode); return connect(mode, makeCode(), rankType); }
  async function join(mode, code, rankType) { mode = normalizeMode(mode); code = String(code || '').trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(code)) throw new Error('Código da sala inválido.'); return connect(mode, code, rankType); }
  async function start() { await ensureInvites(); return true; }
  async function leave() { if (channel) { try { await channel.untrack(); await client.removeChannel(channel); } catch (e) {} } channel = null; state = { code: '', mode: '', max: 0, members: [], ready: false }; onChange(state); }
  function invite(friend) { if (!channel) throw new Error('Crie ou entre em uma sala primeiro.'); return invites.send({ type: 'broadcast', event: 'invite', payload: { from: me(), to: String(friend && (friend.id || friend.jogador_id)), code: state.code, mode: state.mode, rankType: state.rankType } }); }
  function startGame() { if (!channel) throw new Error('Crie ou entre em uma sala primeiro.'); return channel.send({ type: 'broadcast', event: 'start', payload: { mode: state.mode, rankType: state.rankType, by: me().id } }); }
  function jump() { if (!channel) return; return channel.send({ type: 'broadcast', event: 'game', payload: { kind: 'jump', id: me().id } }); }
  function gelo(x, z, yaw) { if (!channel) return; return channel.send({ type: 'broadcast', event: 'game', payload: { kind: 'gelo', id: me().id, x: +x, z: +z, yaw: +yaw } }); }
  function damage(victim, amount, head) { if (!channel || !victim) return; return channel.send({ type: 'broadcast', event: 'game', payload: { kind: 'damage', victim: victim.netId || victim.id, amount: +amount, head: !!head, attacker: me().id } }); }
  function feed(attacker, victim, head) { if (!channel) return; return channel.send({ type: 'broadcast', event: 'game', payload: { kind: 'kill', attacker: attacker && (attacker.netId || attacker.id) || me().id, attackerName: attacker && attacker.nome || me().nome, victim: victim && (victim.netId || victim.id), victimName: victim && victim.nome || 'Jogador', head: !!head } }); }
  function round(data) { if (!channel || !data) return; return channel.send({ type: 'broadcast', event: 'game', payload: { kind: 'round', round: +data.round, winner: +data.winner, score: Array.isArray(data.score) ? data.score.slice(0, 2).map(Number) : null, meta: +data.meta || 10 } }); }
  function sendState(player) { if (!channel || !player) return; channel.send({ type: 'broadcast', event: 'game', payload: { kind: 'state', id: me().id, x: +player.x.toFixed(2), y: +player.y.toFixed(2), z: +player.z.toFixed(2), yaw: +player.yaw.toFixed(3), vida: player.vida, derrubado: !!player.derrubado, visual: window.__FG_GET_VISUAL ? window.__FG_GET_VISUAL() : null, moving: Math.abs(player.passo || 0) > 0.01, jumping: player.y > 0.08 || Math.abs(player.vy || 0) > 0.1 } }); }
  window.FGParty = { start: start, create: create, join: join, leave: leave, invite: invite, startGame: startGame, jump: jump, gelo: gelo, damage: damage, feed: feed, round: round, sendState: sendState, state: function () { return JSON.parse(JSON.stringify(state)); }, onChange: function (fn) { onChange = typeof fn === 'function' ? fn : function () {}; }, onGame: function (fn) { onGame = typeof fn === 'function' ? fn : function () {}; }, onInvite: function (fn) { onInvite = typeof fn === 'function' ? fn : function () {}; }, onStart: function (fn) { onStart = typeof fn === 'function' ? fn : function () {}; }, me: me };
})();
