import { toast, qs } from './ui.js';

function show(err){
  console.error(err);
  toast(err?.message || 'Falha no login');
}

// Mostrar/ocultar senha
qs('#toggle').addEventListener('click', () => {
  const pwd = qs('#password');
  pwd.type = (pwd.type === 'password') ? 'text' : 'password';
});

// Somente login com e-mail/senha
qs('#form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = qs('#email').value.trim();
  const password = qs('#password').value;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return show(error);

  toast('Login efetuado!');
  location.href = './index.html';
});
