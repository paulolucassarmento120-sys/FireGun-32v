/* FireGun-32v · contas, progresso e ranking via Supabase RPC */
(function () {
  var config = {
    url: 'https://gqoljiwxvuduwocmugcl.supabase.co',
    key: 'sb_publishable_fDMCtsqotIwNofD8zsZljQ_7d0KZ5nD'
  };
  function token() { try { return localStorage.getItem('firegun_token'); } catch (e) { return null; } }
  function setToken(v) { try { v ? localStorage.setItem('firegun_token', v) : localStorage.removeItem('firegun_token'); } catch (e) {} }
  async function rpc(name, args) {
    var res = await fetch(config.url + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { apikey: config.key, Authorization: 'Bearer ' + config.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    });
    var text = await res.text(), data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) throw new Error((data && (data.message || data.hint || data.error_description)) || ('Erro ' + res.status));
    return data;
  }
  function localProfile() { try { return JSON.parse(localStorage.getItem('firegun_profile') || 'null'); } catch (e) { return null; } }
  function setProfile(p) { try { p ? localStorage.setItem('firegun_profile', JSON.stringify(p)) : localStorage.removeItem('firegun_profile'); } catch (e) {} }
  async function profile() {
    var t = token(); if (!t) return null;
    try { var r = await rpc('ff_perfil', { p_token: t }); if (!r || !r.logado) { logoutLocal(); return null; } setProfile(r.perfil); return r.perfil; }
    catch (e) { return localProfile(); }
  }
  function logoutLocal() { setToken(null); setProfile(null); }
  async function login(name, password) { var r = await rpc('ff_entrar', { p_nome: name, p_senha: password }); setToken(r.token); setProfile(r.perfil); return r.perfil; }
  async function register(name, password, avatar) { var r = await rpc('ff_criar_conta', { p_nome: name, p_senha: password, p_avatar: avatar || '🦅' }); setToken(r.token); setProfile(r.perfil); return r.perfil; }
  async function save() {
    var t = token(), hook = window.__FG_GET_SAVE;
    if (!t || !hook) return null;
    return rpc('ff_salvar', { p_token: t, p_dados: hook() });
  }
  async function sendMail(destino, carta) {
    var t = token();
    if (!t) throw new Error('Entre na sua conta para enviar cartas.');
    return rpc('ff_enviar_correio', { p_token: t, p_destino: String(destino || ''), p_carta: String(carta || '') });
  }
  async function mail() {
    var t = token();
    if (!t) return [];
    return rpc('ff_listar_correio', { p_token: t });
  }
  async function openMail(id) {
    var t = token();
    if (!t) throw new Error('Entre na sua conta para abrir cartas.');
    return rpc('ff_abrir_correio', { p_token: t, p_id: Number(id) });
  }
  async function setForcedWeapon(destino, arma, ativo) {
    var t = token();
    if (!t) throw new Error('Entre na sua conta para usar o Mod Menu.');
    return rpc('ff_configurar_arma_forcada', { p_token: t, p_destino: String(destino || ''), p_arma: String(arma || ''), p_ativo: !!ativo });
  }
  async function forcedWeapon() {
    var t = token();
    if (!t) return { ativo: false };
    return rpc('ff_minha_arma_forcada', { p_token: t });
  }
  async function addFriend(destino) {
    var t = token();
    if (!t) throw new Error('Entre na sua conta para adicionar amigos.');
    return rpc('ff_adicionar_amigo', { p_token: t, p_destino: String(destino || '') });
  }
  async function friends() {
    var t = token();
    if (!t) return [];
    return rpc('ff_listar_amigos', { p_token: t });
  }
  async function removeFriend(id) {
    var t = token();
    if (!t) throw new Error('Entre na sua conta para remover amigos.');
    return rpc('ff_remover_amigo', { p_token: t, p_amigo: String(id || '') });
  }
  async function ranking() { return rpc('ff_ranking', { p_limite: 50 }); }
  async function logout() { var t = token(); if (t) { try { await rpc('ff_sair', { p_token: t }); } catch (e) {} } logoutLocal(); }
  window.FGCloud = { config: config, rpc: rpc, token: token, profile: profile, login: login, register: register, save: save, sendMail: sendMail, mail: mail, openMail: openMail, setForcedWeapon: setForcedWeapon, forcedWeapon: forcedWeapon, addFriend: addFriend, friends: friends, removeFriend: removeFriend, ranking: ranking, logout: logout, setToken: setToken, setProfile: setProfile };
})();
