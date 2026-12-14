'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAction } from '@/composables/useSupport';
import { AuthService } from '@/services/support.service';
export function EmailSettings() {
  const [token, setToken] = useState(''),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [link, setLink] = useState(''),
    [done, setDone] = useState(false);
  const { act, busy, error } = useAction();
  useEffect(() => {
    const read = () => setToken(window.location.hash.slice(1));
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  return (
    <main>
      <Link href="/">← В кабинет</Link>
      <section className="signin">
        <small>Настройки аккаунта</small>
        <h1>Почта для входа</h1>
        {done ? (
          <p>Новый адрес подтверждён. Теперь используйте его для входа.</p>
        ) : token ? (
          <>
            <p>Подтвердите новый адрес в течение одного часа после запроса.</p>
            <button
              disabled={busy}
              onClick={() =>
                act(async () => {
                  await AuthService.confirmEmail(token);
                  history.replaceState(null, '', '/email');
                  setDone(true);
                })
              }
            >
              Подтвердить адрес
            </button>
          </>
        ) : (
          <>
            <p>До подтверждения вы можете войти по текущему адресу.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void act(async () => {
                  setLink('');
                  const r = await AuthService.changeEmail(email, password);
                  setLink(r.link);
                  setPassword('');
                });
              }}
            >
              <label>
                Текущий пароль
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <label>
                Новая почта
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <button className="primary" disabled={busy}>
                Получить ссылку
              </button>
            </form>
            {link && (
              <div className="notice">
                <b>Тестовый почтовый ящик</b>
                <p>Письмо для {email}</p>
                <a className="underline" href={link}>
                  Открыть одноразовую ссылку
                </a>
              </div>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
