// Заставка с паролем: пока пароль не введён, лендинг не запускается
(() => {
  const HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'; // sha-256 пароля
  const KEY = 'gendery-ok';
  const run = () => { const s = document.createElement('script'); s.src = 'main.js?v=20261218c'; document.body.appendChild(s); };
  if (sessionStorage.getItem(KEY) === HASH) { run(); return; }

  document.documentElement.style.overflow = 'hidden';
  const g = document.createElement('div');
  g.id = 'gate';
  g.innerHTML = `
    <form>
      <div class="g-t">Введите пароль</div>
      <input type="password" inputmode="numeric" autocomplete="off" autofocus>
      <button type="submit">Открыть</button>
      <div class="g-e"></div>
    </form>`;
  const st = document.createElement('style');
  st.textContent = `
    #gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;
      background:linear-gradient(160deg,#ff9a1f,#ff7a00);font-family:Montserrat,Arial,sans-serif}
    #gate form{display:flex;flex-direction:column;gap:14px;align-items:center;padding:36px 40px;border-radius:28px;
      background:rgba(255,255,255,.22);box-shadow:0 10px 40px rgba(160,60,0,.25);backdrop-filter:blur(8px)}
    #gate .g-t{color:#fff;font-weight:700;font-size:24px}
    #gate input{display:block;position:static;opacity:1;visibility:visible;height:auto;background:#fff;color:#5f23a0;width:240px;padding:14px 18px;border:0;border-radius:14px;font-size:20px;text-align:center;outline:none}
    #gate button{width:240px;padding:14px;border:0;border-radius:14px;background:#5f23a0;color:#fff;font-weight:700;font-size:18px;cursor:pointer}
    #gate .g-e{color:#fff;min-height:20px;font-size:15px}`;
  document.head.appendChild(st);
  document.body.appendChild(g);

  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
    .map(b => b.toString(16).padStart(2, '0')).join('');
  g.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const h = await sha(g.querySelector('input').value.trim());
    if (h === HASH) {
      sessionStorage.setItem(KEY, HASH);
      g.remove(); document.documentElement.style.overflow = '';
      window.scrollTo(0, 0); run();
    } else {
      g.querySelector('.g-e').textContent = 'Неверный пароль';
      g.querySelector('input').value = '';
    }
  });
})();
