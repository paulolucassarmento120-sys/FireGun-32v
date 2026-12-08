/* FireGun-32v · interface web de conta e ranking */
(function () {
  var style = document.createElement('style');
  style.textContent = '#fg-tools{position:fixed;right:8px;top:48px;z-index:90;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}#fg-tools button{background:#0d1b24ee;border:1px solid #ffc53d;color:#f4f7f0;padding:8px 10px;font-weight:700}#fg-modal{position:fixed;inset:0;z-index:100;background:#06121acc;display:none;place-items:center;padding:16px;touch-action:auto}#fg-modal.open{display:grid}#fg-box{width:min(430px,94vw);max-height:88vh;overflow:auto;background:#0d1b24;border:2px solid #ffc53d;border-radius:10px;padding:18px;box-sizing:border-box;color:#f4f7f0;user-select:text}#fg-box h2{margin:0 0 10px;color:#ffc53d;font-family:Impact,sans-serif;font-style:italic;text-transform:uppercase}#fg-box p{opacity:.86}#fg-box form{display:grid;gap:8px}#fg-box input{background:#ffffff1a;border:1px solid #ffffff33;width:100%;box-sizing:border-box}#fg-box button{background:#ffc53d;color:#17222a;font-weight:800}#fg-box .fg-row{display:flex;gap:8px;align-items:center;justify-content:flex-end;margin-top:12px}#fg-box .fg-secondary{background:#ffffff18;color:#f4f7f0}#fg-box .fg-error{color:#ff9898;min-height:20px}#fg-ranking{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px}#fg-ranking th,#fg-ranking td{text-align:left;padding:7px 4px;border-bottom:1px solid #ffffff1c}#fg-ranking th{color:#ffc53d}#fg-status{font-size:12px;color:#9fe8ff;max-width:180px;text-align:right}';
  document.head.appendChild(style);
  var tools = document.createElement('div'); tools.id = 'fg-tools';
  tools.innerHTML = '<span id="fg-status"></span><button id="fg-account">Conta</button><button id="fg-rank">Ranking</button>';
  document.body.appendChild(tools);
  var modal = document.createElement('div'); modal.id = 'fg-modal';
  modal.innerHTML = '<section id="fg-box" role="dialog" aria-modal="true"><h2 id="fg-title">FireGun-32v</h2><div id="fg-content"></div></section>';
  document.body.appendChild(modal);
  var content = modal.querySelector('#fg-content'), status = tools.querySelector('#fg-status');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function close() { modal.classList.remove('open'); }
  function open(html) { content.innerHTML = html; modal.classList.add('open'); }
  function setStatus(p) { status.textContent = p ? '● ' + p.nome : '● não conectado'; status.style.color = p ? '#5fd16a' : '#ffc53d'; tools.querySelector('#fg-account').textContent = p ? 'Minha conta' : 'Entrar'; }
  function accountForm(message) {
    open('<p>Crie uma conta ou entre para salvar seu progresso e aparecer no ranking global.</p><form id="fg-form"><input name="nome" maxlength="16" pattern="[A-Za-z0-9_]{3,16}" placeholder="Nome (3–16 letras, números ou _)" required><input name="senha" type="password" minlength="6" placeholder="Senha (mínimo 6 caracteres)" required><div class="fg-error" id="fg-error">'+(message ? esc(message) : '')+'</div><div class="fg-row"><button type="button" class="fg-secondary" data-close>Fechar</button><button data-acao="entrar" type="button">Entrar</button><button data-acao="criar" type="button">Criar conta</button></div></form>');
    content.querySelector('[data-close]').onclick = close;
    var form = content.querySelector('form'), nome = form.querySelector('[name="nome"]'), senha = form.querySelector('[name="senha"]');
    async function enviar(acao) { if (!form.reportValidity()) return; var botoes = form.querySelectorAll('[data-acao]'), erro = content.querySelector('#fg-error'); botoes.forEach(function (b) { b.disabled = true; }); erro.textContent = acao === 'criar' ? 'Criando conta…' : 'Entrando…'; try { var p = acao === 'criar' ? await FGCloud.register(nome.value.trim(), senha.value, '🦅') : await FGCloud.login(nome.value.trim(), senha.value); setStatus(p); close(); if (window.__FG_LOAD_CLOUD) await window.__FG_LOAD_CLOUD(); } catch (x) { erro.textContent = x.message || 'Não foi possível conectar.'; botoes.forEach(function (b) { b.disabled = false; }); } }
    form.querySelectorAll('[data-acao]').forEach(function (b) { b.onclick = function () { enviar(b.dataset.acao); }; });
    form.onsubmit = function (e) { e.preventDefault(); enviar('entrar'); };
  }
  async function showAccount() {
    var p = await FGCloud.profile();
    if (!p) return accountForm();
    open('<div style="display:flex;gap:12px;align-items:center"><span style="font-size:38px">'+esc(p.avatar || '🦅')+'</span><div><b style="font-size:20px">'+esc(p.nome)+'</b><br><span>'+esc(p.patente || 'Bronze')+' · '+Number(p.pontos || 0).toLocaleString('pt-BR')+' pontos</span></div></div><p>Seu progresso é salvo automaticamente no Supabase ao jogar.</p><div class="fg-row"><button class="fg-secondary" data-close>Fechar</button><button id="fg-logout">Sair da conta</button></div>');
    content.querySelector('[data-close]').onclick = close; content.querySelector('#fg-logout').onclick = async function () { await FGCloud.logout(); setStatus(null); close(); };
  }
  async function showRanking() {
    open('<p>Carregando ranking global…</p>');
    try { var rows = await FGCloud.ranking(); open('<h2>Ranking global</h2><table id="fg-ranking"><thead><tr><th>#</th><th>Jogador</th><th>Pontos</th><th>Vitórias</th></tr></thead><tbody>'+((rows || []).map(function (r) { return '<tr><td>'+r.posicao+'</td><td>'+esc(r.avatar || '🦅')+' '+esc(r.nome)+'</td><td>'+Number(r.pontos || 0).toLocaleString('pt-BR')+'</td><td>'+r.vitorias+'</td></tr>'; }).join('') || '<tr><td colspan="4">Ainda não há partidas registradas.</td></tr>')+'</tbody></table><div class="fg-row"><button class="fg-secondary" data-close>Fechar</button></div>'); content.querySelector('[data-close]').onclick = close; } catch (e) { open('<p class="fg-error">Não foi possível carregar o ranking agora.</p><div class="fg-row"><button class="fg-secondary" data-close>Fechar</button></div>'); content.querySelector('[data-close]').onclick = close; }
  }
  tools.querySelector('#fg-account').onclick = showAccount; tools.querySelector('#fg-rank').onclick = showRanking; modal.onclick = function (e) { if (e.target === modal) close(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.__FG_START_UI = async function () { var p = await FGCloud.profile(); setStatus(p); if (p && window.__FG_LOAD_CLOUD) await window.__FG_LOAD_CLOUD(); };
  window.__FG_START_UI();
})();
