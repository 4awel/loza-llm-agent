# Файлы реализации

Пути указаны от корня проекта. Список охватывает исходники, конфигурацию и материалы сдачи.

## Добавлены

- `.env.example`
- `.gitignore`
- `FILES.md`
- `README.md`
- `backend/.dockerignore`
- `backend/Dockerfile`
- `backend/prisma/migrations/202612120001_initial/migration.sql`
- `backend/prisma/migrations/202612120002_email/migration.sql`
- `backend/prisma/migrations/migration_lock.toml`
- `backend/prisma/schema.prisma`
- `backend/prisma/seed.cjs`
- `backend/src/core/entity/support.spec.ts`
- `backend/src/core/entity/support.ts`
- `backend/src/core/repositories/abstracts/support.repository.ts`
- `backend/src/core/repositories/prisma-repo/support.repository.ts`
- `backend/src/core/transformers/profile.transformer.ts`
- `backend/src/core/use-case/auth/auth.use-case.ts`
- `backend/src/core/use-case/support/support.use-case.ts`
- `backend/src/http/controllers.ts`
- `backend/src/http/dto.ts`
- `backend/src/http/session.guard.ts`
- `backend/src/integration/knowledge.spec.ts`
- `backend/src/integration/knowledge.ts`
- `backend/test/support.e2e-spec.ts`
- `biome.json`
- `compose.yaml`
- `frontend/.dockerignore`
- `frontend/.prettierrc`
- `frontend/Dockerfile`
- `frontend/app/email/page.tsx`
- `frontend/app/globals.css`
- `frontend/app/layout.tsx`
- `frontend/app/page.tsx`
- `frontend/components/layout/Providers.tsx`
- `frontend/components/pages/Chat.tsx`
- `frontend/components/pages/EmailSettings.tsx`
- `frontend/components/pages/Manager.tsx`
- `frontend/components/pages/Workspace.tsx`
- `frontend/components/ui/Messages.tsx`
- `frontend/composables/useSupport.ts`
- `frontend/eslint.config.mjs`
- `frontend/models/support.ts`
- `frontend/next-env.d.ts`
- `frontend/next.config.mjs`
- `frontend/package-lock.json`
- `frontend/package.json`
- `frontend/postcss.config.mjs`
- `frontend/services/api/api.ts`
- `frontend/services/support.service.ts`
- `frontend/store/hooks.ts`
- `frontend/store/slices/session.ts`
- `frontend/tsconfig.json`
- `loza365.zip`

## Изменены

- `backend/README.md`
- `backend/package-lock.json`
- `backend/package.json`
- `backend/src/app.module.ts`
- `backend/src/main.ts`

## Удалены

Удалённых файлов нет.

## Переход на алиасы

- `AGENTS.md`
- `FILES.md`
- `backend/eslint.config.mjs`
- `backend/package.json`
- `backend/src/app.controller.spec.ts`
- `backend/src/app.controller.ts`
- `backend/src/app.module.ts`
- `backend/src/core/entity/support.spec.ts`
- `backend/src/core/repositories/abstracts/support.repository.ts`
- `backend/src/core/repositories/prisma-repo/support.repository.ts`
- `backend/src/core/transformers/profile.transformer.ts`
- `backend/src/core/use-case/auth/auth.use-case.ts`
- `backend/src/core/use-case/support/support.use-case.ts`
- `backend/src/http/controllers.ts`
- `backend/src/http/session.guard.ts`
- `backend/src/integration/knowledge.spec.ts`
- `backend/src/main.ts`
- `backend/test/app.e2e-spec.ts`
- `backend/test/jest-e2e.json`
- `backend/test/support.e2e-spec.ts`
- `backend/tsconfig.json`
- `frontend/app/layout.tsx`
- `frontend/components/pages/Workspace.tsx`
- `frontend/eslint.config.mjs`
- `frontend/services/support.service.ts`
- `frontend/store/hooks.ts`
- `loza365.zip`

## Предметные модули NestJS

### Добавлены

- `backend/src/core/auth/auth.controller.ts`
- `backend/src/core/auth/auth.module.ts`
- `backend/src/core/auth/dto/credentials.dto.ts`
- `backend/src/core/auth/dto/email-token.dto.ts`
- `backend/src/core/auth/dto/register.dto.ts`
- `backend/src/core/auth/guard/session.guard.ts`
- `backend/src/core/auth/session-cookie.ts`
- `backend/src/core/auth/session.module.ts`
- `backend/src/core/auth/session.types.ts`
- `backend/src/core/chat/chat.controller.ts`
- `backend/src/core/chat/chat.module.ts`
- `backend/src/core/chat/dto/change.dto.ts`
- `backend/src/core/chat/dto/decision.dto.ts`
- `backend/src/core/chat/dto/message.dto.ts`
- `backend/src/core/prisma/prisma-data-service.module.ts`
- `backend/src/core/ticket/dto/reply.dto.ts`
- `backend/src/core/ticket/ticket.controller.ts`
- `backend/src/core/ticket/ticket.module.ts`
- `backend/src/core/use-case/auth/auth-use-case.module.ts`
- `backend/src/core/use-case/chat/chat-use-case.module.ts`
- `backend/src/core/use-case/chat/chat.use-case.ts`
- `backend/src/core/use-case/ticket/ticket-use-case.module.ts`
- `backend/src/core/use-case/ticket/ticket.use-case.ts`
- `backend/src/integration/knowledge.module.ts`

### Изменены

- `AGENTS.md`
- `FILES.md`
- `backend/src/app.module.ts`
- `backend/src/core/use-case/auth/auth.use-case.ts`
- `backend/test/support.e2e-spec.ts`
- `loza365.zip`

### Удалены

- `backend/src/core/use-case/support/support.use-case.ts`
- `backend/src/http/controllers.ts`
- `backend/src/http/dto.ts`
- `backend/src/http/session.guard.ts`

## Доменные сущности и профиль пользователя

### Добавлены

- `backend/src/core/auth/types/auth-session.ts`
- `backend/src/core/chat/types/chat-view.ts`
- `backend/src/core/entity/certificate.entity.spec.ts`
- `backend/src/core/entity/certificate.entity.ts`
- `backend/src/core/entity/message.entity.ts`
- `backend/src/core/entity/pending.entity.ts`
- `backend/src/core/entity/props/certificate.props.ts`
- `backend/src/core/entity/props/message.props.ts`
- `backend/src/core/entity/props/pending.props.ts`
- `backend/src/core/entity/props/ticket.props.ts`
- `backend/src/core/entity/props/user.props.ts`
- `backend/src/core/entity/ticket.entity.ts`
- `backend/src/core/entity/user.entity.ts`
- `backend/src/core/mappers/certificate.mapper.ts`
- `backend/src/core/mappers/message.mapper.ts`
- `backend/src/core/mappers/pending.mapper.ts`
- `backend/src/core/mappers/ticket.mapper.ts`
- `backend/src/core/mappers/user.mapper.ts`
- `backend/src/core/repositories/abstracts/props/proposal.props.ts`
- `backend/src/core/repositories/abstracts/types/conversation.ts`
- `backend/src/core/ticket/types/ticket-action.ts`
- `backend/src/core/transformers/message.transformer.ts`
- `backend/src/core/transformers/ticket.transformer.ts`
- `backend/src/core/use-case/chat/photo-report.ts`
- `backend/src/core/user/dto/profile.dto.ts`
- `backend/src/core/user/types/profile.ts`
- `backend/src/core/user/user.controller.ts`
- `backend/src/core/user/user.module.ts`
- `backend/src/integration/knowledge.types.ts`

### Изменены

- `AGENTS.md`
- `FILES.md`
- `backend/src/app.module.ts`
- `backend/src/core/auth/auth.controller.ts`
- `backend/src/core/auth/session.types.ts`
- `backend/src/core/repositories/abstracts/support.repository.ts`
- `backend/src/core/repositories/prisma-repo/support.repository.ts`
- `backend/src/core/transformers/profile.transformer.ts`
- `backend/src/core/use-case/auth/auth.use-case.ts`
- `backend/src/core/use-case/chat/chat.use-case.ts`
- `backend/src/core/use-case/ticket/ticket.use-case.ts`
- `backend/src/integration/knowledge.spec.ts`
- `backend/src/integration/knowledge.ts`
- `backend/test/support.e2e-spec.ts`
- `frontend/services/support.service.ts`
- `loza365.zip`

### Удалены

- `backend/src/core/entity/support.spec.ts`
- `backend/src/core/entity/support.ts`

## Настройка окружения

Добавлены локальные файлы (исключены из архива и Git):

- `.env`
- `backend/.env` (ссылка на `../.env`)

Изменены:

- `.env.example`
- `compose.yaml`
- `README.md`
- `FILES.md`
- `loza365.zip`

Удалённых файлов нет.

## Подключение Groq

### Добавлены

- `backend/src/integration/groq-knowledge.model.ts`
- `backend/src/integration/request-completion.ts`

### Изменены

- `.env`
- `.env.example`
- `FILES.md`
- `README.md`
- `backend/src/core/use-case/chat/chat.use-case.ts`
- `backend/src/integration/knowledge.module.ts`
- `backend/src/integration/knowledge.spec.ts`
- `backend/src/integration/knowledge.ts`
- `backend/src/integration/knowledge.types.ts`
- `backend/test/support.e2e-spec.ts`
- `compose.yaml`
- `loza365.zip`

Файл `.env` хранится только локально. Удалённых файлов нет.

## Завершение диалога с менеджером

### Добавлены

- `backend/prisma/migrations/202612140001_ticket_sessions/migration.sql`
- `backend/src/core/use-case/ticket/ticket-session.spec.ts`
- `backend/src/core/use-case/ticket/ticket-session.ts`
- `frontend/components/ui/TicketDeadline.tsx`

### Изменены

- `FILES.md`
- `README.md`
- `backend/prisma/schema.prisma`
- `backend/src/core/chat/chat.controller.ts`
- `backend/src/core/chat/types/chat-view.ts`
- `backend/src/core/entity/props/ticket.props.ts`
- `backend/src/core/entity/ticket.entity.ts`
- `backend/src/core/mappers/ticket.mapper.ts`
- `backend/src/core/repositories/abstracts/support.repository.ts`
- `backend/src/core/repositories/abstracts/types/conversation.ts`
- `backend/src/core/repositories/prisma-repo/support.repository.ts`
- `backend/src/core/ticket/ticket.controller.ts`
- `backend/src/core/ticket/types/ticket-action.ts`
- `backend/src/core/transformers/ticket.transformer.ts`
- `backend/src/core/use-case/chat/chat.use-case.ts`
- `backend/src/core/use-case/ticket/ticket.use-case.ts`
- `backend/test/support.e2e-spec.ts`
- `frontend/components/pages/Chat.tsx`
- `frontend/components/pages/Manager.tsx`
- `frontend/models/support.ts`
- `frontend/next-env.d.ts`
- `frontend/services/support.service.ts`
- `loza365.zip`

Удалённых файлов нет.

## Генерация ответов Groq и YandexGPT

### Добавлены

- `backend/src/core/use-case/chat/chat.use-case.spec.ts`
- `backend/src/core/use-case/chat/model-question.ts`
- `backend/src/integration/check-llm.ts`
- `backend/src/integration/knowledge-base.ts`
- `backend/src/integration/model-dialogue.ts`

### Изменены

- `FILES.md`
- `README.md`
- `backend/package.json`
- `backend/src/core/repositories/abstracts/types/conversation.ts`
- `backend/src/core/repositories/prisma-repo/support.repository.ts`
- `backend/src/core/use-case/auth/auth.use-case.ts`
- `backend/src/core/use-case/chat/chat.use-case.ts`
- `backend/src/core/use-case/ticket/ticket-session.spec.ts`
- `backend/src/integration/groq-knowledge.model.ts`
- `backend/src/integration/knowledge.spec.ts`
- `backend/src/integration/knowledge.ts`
- `backend/src/integration/knowledge.types.ts`
- `backend/src/main.ts`
- `backend/test/support.e2e-spec.ts`
- `frontend/app/globals.css`
- `frontend/components/pages/Chat.tsx`
- `frontend/components/ui/Messages.tsx`
- `loza365.zip`

Удалённых файлов нет. При сборке сохранён существующий пользовательский biome.json. Файл .env в архив не входит.

## Ответы ИИ с данными из БД без шаблонных реплик

### Добавлены

- `backend/src/core/use-case/chat/chat-data.ts`
- `backend/src/core/use-case/chat/chat-data.types.ts`

### Изменены

- `FILES.md`
- `README.md`
- `backend/src/core/use-case/chat/chat.use-case.spec.ts`
- `backend/src/core/use-case/chat/chat.use-case.ts`
- `backend/src/core/use-case/chat/model-question.ts`
- `backend/src/integration/knowledge-base.ts`
- `backend/src/integration/knowledge.types.ts`
- `backend/src/integration/model-dialogue.ts`
- `backend/test/support.e2e-spec.ts`
- `loza365.zip`

Удалённых файлов нет. Файл .env в архив не входит.

## Развёртывание и условия оценки

Добавлены `render.yaml`, `netlify.toml`, `LICENSE` и `loza-llm-agent.zip`.
Изменены `frontend/package.json`, `frontend/package-lock.json`, `README.md` и `FILES.md`.
Удалённых файлов нет.

## Статическая сборка Netlify

Добавлен `frontend/netlify-build.mjs`. Изменены `.gitignore`, `frontend/.dockerignore`, `frontend/next.config.mjs`, `frontend/package.json`, `netlify.toml`, `README.md`, `FILES.md`, `loza-llm-agent.zip`. Удалённых файлов нет.
