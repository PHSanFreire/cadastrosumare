(async () => {
  const { data: { session } } = await supabase.auth.getSession();
  const isLogin = location.pathname.endsWith('login.html');
  if (!session && !isLogin) {
    location.replace('./login.html');
    return;
  }
  const header = document.querySelector('header .container');
  if (header && !isLogin) {
    const btn = document.createElement('button');
    btn.textContent = 'Sair';
    btn.className = 'px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700';
    btn.addEventListener('click', async () => {
      await supabase.auth.signOut();
      location.replace('./login.html');
    });
    const nav = header.querySelector('nav');
    if (nav) nav.appendChild(btn);
  }
})();