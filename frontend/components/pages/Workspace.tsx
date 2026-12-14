'use client';
import { useEffect, useState } from 'react';
import { AuthService } from '@/services/support.service';
import { ApiError } from '@/services/api/api';
import { useAction } from '@/composables/useSupport';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setUser } from '@/store/slices/session';
import { Chat } from '@/components/pages/Chat';
import { Manager } from '@/components/pages/Manager';
export function Workspace() {
  const user = useAppSelector((s) => s.session.user),
    dispatch = useAppDispatch(),
    action = useAction();
  const [loading, setLoading] = useState(true),
    [failure, setFailure] = useState(''),
    [attempt, retry] = useState(0),
    [register, setRegister] = useState(false);
  const [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [name, setName] = useState('');
  useEffect(() => {
    const c = new AbortController();
    AuthService.me(c.signal)
      .then((p) => {
        if (!c.signal.aborted) dispatch(setUser(p));
      })
      .catch((e) => {
        if (!c.signal.aborted && !(e instanceof ApiError && e.status === 401))
          setFailure(e.message);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [dispatch, attempt]);
  return (
    <>
      <header>
        <div className="brand">
          <i aria-hidden="true">❧</i>Loza<span>365</span>
        </div>
        {user && (
          <button
            onClick={() =>
              action.act(async () => {
                await AuthService.logout();
                dispatch(setUser(null));
              })
            }
          >
            Выйти
          </button>
        )}
      </header>
      <main>
        {loading ? (
          <p>Загружаем кабинет…</p>
        ) : failure ? (
          <div role="alert">
            {failure}{' '}
            <button
              onClick={() => {
                setFailure('');
                setLoading(true);
                retry((v) => v + 1);
              }}
            >
              Повторить
            </button>
          </div>
        ) : user ? (
          user.manager ? (
            <Manager managerId={user.id} />
          ) : (
            <Chat key={user.id} />
          )
        ) : (
          <div className="signin">
            <small>Клиентская поддержка</small>
            <h1>{register ? 'Регистрация' : 'Вход в кабинет'}</h1>
            <p>Войдите, чтобы обсудить заказ или задать вопрос о вашей лозе.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void action.act(async () => {
                  const p = register
                    ? await AuthService.register(email, password, name)
                    : await AuthService.login(email, password);
                  setPassword('');
                  dispatch(setUser(p));
                });
              }}
            >
              {register && (
                <label>
                  ФИО
                  <input
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
              )}
              <label>
                Почта
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label>
                Пароль
                <input
                  type="password"
                  autoComplete={register ? 'new-password' : 'current-password'}
                  minLength={8}
                  maxLength={128}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <button disabled={action.busy} className="primary">
                {register ? 'Создать аккаунт' : 'Войти'}
              </button>
            </form>
            <button
              className="link"
              onClick={() => {
                setPassword('');
                setRegister((v) => !v);
              }}
            >
              {register ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}
            </button>
          </div>
        )}
        {action.error && <p role="alert">{action.error}</p>}
      </main>
    </>
  );
}
