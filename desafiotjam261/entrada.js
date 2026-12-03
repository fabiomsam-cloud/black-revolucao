// Desafio Lei 261 - TJ-AM · tela de entrada.
// Confere o acesso do aluno e só então carrega o conteúdo e a plataforma (app.js, sem alteração).
(function () {
  'use strict';
  var API = 'https://jhungxnsxehqpnijwzwn.supabase.co/functions/v1/desafiotjam261';
  var CHAVE = 'desafiotjam261-sessao';
  var APOSTILA = 'apostila-lei-261-2027.pdf';
  var $ = function (s) { return document.querySelector(s); };
  var caixa, sessao = null;

  function guardada() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function guardar(v) { try { v ? localStorage.setItem(CHAVE, v) : localStorage.removeItem(CHAVE); } catch (e) { /* navegação privada */ } }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function pedir(rota, opcoes) {
    opcoes = opcoes || {};
    var cab = {};
    if (opcoes.corpo) cab['Content-Type'] = 'application/json';
    if (opcoes.sessao) cab['Authorization'] = 'Bearer ' + opcoes.sessao;
    return fetch(API + rota, { method: opcoes.corpo ? 'POST' : 'GET', headers: cab, body: opcoes.corpo ? JSON.stringify(opcoes.corpo) : undefined });
  }

  function carregando(texto) {
    caixa.innerHTML = '<div class="entrada-carregando" role="status"><i aria-hidden="true"></i><span>' + esc(texto) + '</span></div>';
  }

  function telaEntrar(aviso, email) {
    caixa.innerHTML =
      '<form class="entrada-form" novalidate>' +
      '<div class="sobre">Área do aluno</div><h2>Entrar no desafio</h2>' +
      '<p class="apoio">Use o e-mail da compra e a senha que você criou.</p>' +
      '<label for="en-email">E-mail</label><input id="en-email" type="email" autocomplete="username" inputmode="email" required value="' + esc(email || '') + '">' +
      '<label for="en-senha">Senha</label><input id="en-senha" type="password" autocomplete="current-password" required>' +
      '<div class="aviso" role="alert"' + (aviso ? '' : ' hidden') + '>' + esc(aviso || '') + '</div>' +
      '<button class="btn" type="submit">Entrar</button>' +
      '<p class="rodape">Primeiro acesso? Abra o link que você recebeu no WhatsApp depois da compra para criar sua senha.</p>' +
      '</form>';
    var f = caixa.querySelector('form'), av = f.querySelector('.aviso'), bt = f.querySelector('button');
    (email ? f.querySelector('#en-senha') : f.querySelector('#en-email')).focus();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var em = f.querySelector('#en-email').value.trim(), se = f.querySelector('#en-senha').value;
      if (!em || !se) { av.hidden = false; av.textContent = 'Informe e-mail e senha.'; return; }
      bt.disabled = true; bt.textContent = 'Entrando…'; av.hidden = true;
      pedir('/entrar', { corpo: { email: em, senha: se } }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }).then(function (x) {
        if (!x.ok || !x.j.sessao) { bt.disabled = false; bt.textContent = 'Entrar'; av.hidden = false; av.textContent = x.j.erro || 'Não foi possível entrar. Tente de novo.'; return; }
        guardar(x.j.sessao); abrir(x.j.sessao);
      }).catch(function () { bt.disabled = false; bt.textContent = 'Entrar'; av.hidden = false; av.textContent = 'Sem conexão. Confira a internet e tente de novo.'; });
    });
  }

  function telaCriarSenha(token, info) {
    var primeiro = (info.nome || '').trim().split(' ')[0];
    caixa.innerHTML =
      '<form class="entrada-form" novalidate>' +
      '<div class="sobre">Primeiro acesso</div><h2>' + (primeiro ? esc(primeiro) + ', crie sua senha' : 'Crie sua senha') + '</h2>' +
      '<p class="apoio">Seu login é <strong>' + esc(info.email) + '</strong>. Você vai usar essa senha nas próximas vezes.</p>' +
      '<input type="email" autocomplete="username" value="' + esc(info.email) + '" hidden>' +
      '<label for="cs-senha">Nova senha (mínimo de 6 caracteres)</label><input id="cs-senha" type="password" autocomplete="new-password" minlength="6" required>' +
      '<label for="cs-senha2">Repita a senha</label><input id="cs-senha2" type="password" autocomplete="new-password" minlength="6" required>' +
      '<div class="aviso" role="alert" hidden></div>' +
      '<button class="btn" type="submit">Criar senha e entrar</button>' +
      '</form>';
    var f = caixa.querySelector('form'), av = f.querySelector('.aviso'), bt = f.querySelector('button');
    f.querySelector('#cs-senha').focus();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var s1 = f.querySelector('#cs-senha').value, s2 = f.querySelector('#cs-senha2').value;
      if (s1.length < 6) { av.hidden = false; av.textContent = 'A senha precisa ter pelo menos 6 caracteres.'; return; }
      if (s1 !== s2) { av.hidden = false; av.textContent = 'As duas senhas não são iguais.'; return; }
      bt.disabled = true; bt.textContent = 'Criando…'; av.hidden = true;
      pedir('/senha', { corpo: { token: token, senha: s1 } }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }).then(function (x) {
        if (!x.ok || !x.j.sessao) { bt.disabled = false; bt.textContent = 'Criar senha e entrar'; av.hidden = false; av.textContent = x.j.erro || 'Não foi possível criar a senha. Tente de novo.'; return; }
        guardar(x.j.sessao); limparEndereco(); abrir(x.j.sessao);
      }).catch(function () { bt.disabled = false; bt.textContent = 'Criar senha e entrar'; av.hidden = false; av.textContent = 'Sem conexão. Confira a internet e tente de novo.'; });
    });
  }

  function limparEndereco() {
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* segue */ }
  }

  var MOTIVOS = {
    acesso_cortado: 'Seu acesso foi encerrado. Se isso for um engano, fale com o suporte.',
    acesso_vencido: 'Seu acesso de 12 meses terminou.',
    sem_sessao: ''
  };

  function abrir(tok) {
    carregando('Abrindo seu desafio…');
    Promise.all([pedir('/conteudo', { sessao: tok }), pedir('/dados', { sessao: tok })]).then(function (rs) {
      var c = rs[0], d = rs[1];
      if (c.status === 401 || d.status === 401) {
        guardar(null);
        return c.json().catch(function () { return {}; }).then(function (j) { telaEntrar(MOTIVOS[j.erro] || ''); });
      }
      if (!c.ok || !d.ok) throw new Error('indisponivel');
      return Promise.all([c.json(), d.text()]).then(function (x) {
        sessao = tok;
        var dados = document.createElement('script');
        dados.src = URL.createObjectURL(new Blob([x[1]], { type: 'text/javascript' }));
        dados.onload = function () {
          var app = document.createElement('script');
          app.src = 'app.js';
          app.onload = function () { document.body.classList.remove('trancado'); caixa.innerHTML = ''; };
          app.onerror = function () { telaErro(); };
          document.head.appendChild(app);
        };
        dados.onerror = function () { telaErro(); };
        document.head.appendChild(dados);
      });
    }).catch(function () { telaErro(); });
  }

  function telaErro() {
    caixa.innerHTML = '<div class="entrada-form"><h2>Não deu para abrir agora</h2><p class="apoio">Confira sua internet e tente de novo.</p><button class="btn" type="button">Tentar de novo</button></div>';
    caixa.querySelector('button').addEventListener('click', function () { location.reload(); });
  }

  // Apostila: o botão da plataforma aponta para um arquivo que só existe na pasta privada.
  // O clique é atendido aqui com um endereço temporário, sem mexer na plataforma.
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href$="' + APOSTILA + '"]') : null;
    if (!a || !sessao) return;
    ev.preventDefault();
    pedir('/conteudo', { sessao: sessao }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.apostila) location.href = j.apostila; else alert('Não foi possível baixar a apostila agora. Tente de novo em instantes.');
    }).catch(function () { alert('Sem conexão. Confira a internet e tente de novo.'); });
  }, true);

  function iniciar() {
    caixa = $('#entrada-caixa');
    var token = new URLSearchParams(location.search).get('t');
    if (token) {
      carregando('Conferindo seu link…');
      pedir('/link?t=' + encodeURIComponent(token)).then(function (r) { return r.json(); }).then(function (j) {
        if (j.ok) return telaCriarSenha(token, j);
        limparEndereco();
        if (j.motivo === 'link_usado') return telaEntrar('Este link já foi usado. Entre com seu e-mail e sua senha.', j.email);
        if (j.motivo === 'link_vencido') return telaEntrar('Este link venceu. Se você já criou a senha, entre abaixo; se não, peça um novo link ao suporte.');
        if (j.motivo === 'acesso_encerrado') return telaEntrar('Seu acesso está encerrado.');
        telaEntrar('Link inválido. Entre com seu e-mail e sua senha.');
      }).catch(function () { telaErro(); });
      return;
    }
    var tok = guardada();
    if (tok) abrir(tok); else telaEntrar('');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
