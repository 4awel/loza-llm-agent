import type { Conversation } from '@/core/repositories/abstracts/types/conversation';
import type { Message } from '@/core/entity/message.entity';
import type { Certificate } from '@/core/entity/certificate.entity';
import type {
  ChatData,
  LookupResult,
} from '@/core/use-case/chat/chat-data.types';
import { photoReport } from '@/core/use-case/chat/photo-report';

const registry = 'Реестр сертификатов';

function codesIn(text: string) {
  return text
    .toUpperCase()
    .match(/(?:LZ|ЛЗ)-[\p{L}\d-]+/gu)
    ?.map((code) => code.replace('ЛЗ', 'LZ'));
}

// Only use a recent selection in this conversation. Permissions are checked again below.
function lastSelection(history: Message[]) {
  for (const message of history.slice(0, -1).reverse()) {
    if (
      message.author === 'manager' ||
      message.source?.startsWith('Обращение №')
    )
      break;
    if (message.author !== 'assistant') continue;
    if (
      message.source === 'Правила доступа' ||
      message.source === 'Правила поддержки'
    )
      break;
    if (
      !/Реестр сертификатов|Статусы фото|Проверка заказа|Доступные сертификаты/.test(
        message.source ?? '',
      )
    )
      continue;
    const codes = codesIn(message.text + ' ' + message.source);
    return codes && new Set(codes).size === 1 ? codes : undefined;
  }
}

function nameFor(vine: Certificate, userId: string) {
  if ((vine.ownerId ?? vine.buyerId) !== userId)
    return 'имя доступно только владельцу';
  return vine.name || 'имя не указано';
}

function data(
  registry: ChatData['registry'],
  rows: string[],
  source: string,
): LookupResult {
  return { kind: 'data', data: { registry, rows, source } };
}

export async function lookupChatData(
  chat: Conversation,
  userId: string,
  text: string,
  history: Message[],
): Promise<LookupResult> {
  const explicit = codesIn(text);
  const name = /имя|имени|имена|фио|фамили|на кого оформ|кому принадлеж/i.test(
    text,
  );
  const edit = /испр+ав|опечат|переимен|измен|поменя|замени|сменить/i.test(
    text,
  );
  const negated =
    /не (?:хочу|нужно|надо|просил|меняй|испр|измен|буду|собираюсь)|без (?:испр|измен)/i.test(
      text,
    );
  const rename = !negated && edit && (name || /опечат|переимен/i.test(text));
  const generalName =
    !explicit &&
    /как указать|кто (?:может )?(?:укажет|заполнит|вводит)|если (?:не )?указа|при активации|куда вписать|как заполнить|как тебя зовут|тво[её] имя/i.test(
      text,
    );
  const readName =
    name &&
    !generalName &&
    !rename &&
    (!negated || /узнать|покаж|скажи|какое|чь[её]/i.test(text));
  const plural = /сертификаты|сертификатов|имена|все мои|всех лоз/i.test(text);
  const list =
    /мои (?:сертификат|лоз)|список (?:моих )?(?:сертификат|лоз)|^(?:покажи(?:те)? )?сертификаты?[?.! ]*$/i.test(
      text,
    );
  const previous = history.at(-2);
  const choosing =
    explicit &&
    previous?.author === 'assistant' &&
    /Доступные сертификаты/.test(previous.source ?? '') &&
    /^(?:LZ|ЛЗ)-[\p{L}\d-]+$/iu.test(text.trim());
  const photo =
    /фото|снимок|снимк/i.test(text) ||
    !!(choosing && /фото/i.test(previous.source + ' ' + previous.text));
  const order =
    /заказ|оплат/i.test(text) ||
    !!(choosing && /заказ/i.test(previous.source + ' ' + previous.text));
  const status = /статус/i.test(text);
  const general =
    /кто|кому|как подключить|как получать|куда приходят|как работает|как увидеть|увижу ли|когда приходят|после активации|куда попада|расскажи|объясни|как оформить|как заказать|как оплатить/i.test(
      text,
    );
  if (rename && !order && !photo) return { kind: 'question', form: 'rename' };
  if (
    !explicit &&
    !list &&
    !readName &&
    general &&
    !/не приш|не получил|почему|пропал/i.test(text)
  )
    return { kind: 'question' };
  if (
    readName &&
    !explicit &&
    /профил|аккаунт|мо[её] имя|мо[её] фио/i.test(text)
  )
    return data('profile', [(await chat.profile()).name], 'Профиль');
  const codes =
    explicit ??
    (!plural && !list && (readName || photo || order || status)
      ? lastSelection(history)
      : undefined);
  if (!codes && !readName && !list && !photo && !order)
    return {
      kind: 'question',
      form: /почт|email/i.test(text) ? 'email' : undefined,
    };
  const vines = await chat.vines();
  const selected = codes ? vines.filter((v) => codes.includes(v.code)) : vines;
  if (codes?.some((code) => !selected.some((v) => v.code === code)))
    return { kind: 'denied' };
  if (!selected.length) return data('empty', ['Сертификаты · 0'], registry);
  if (readName && !order && !photo)
    return data(
      'names',
      selected.map((v) => v.code + ' — ' + nameFor(v, userId)),
      registry,
    );
  if (list && !codes && !order && !photo)
    return data(
      'list',
      selected.map((v) => v.code),
      registry,
    );
  const relevant = selected.filter(
    (v) =>
      codes ||
      (photo && !/подарил|даритель/i.test(text)
        ? v.ownerId === userId
        : v.buyerId === userId),
  );
  if (!relevant.length) return { kind: 'denied' };
  if (!codes && relevant.length > 1) {
    const field = photo ? 'фото' : 'заказ';
    return data(
      photo ? 'photo' : 'order',
      relevant.map((v) => v.code),
      'Доступные сертификаты · ' + field,
    );
  }
  const rows: string[] = [];
  for (const vine of relevant) {
    if (order && vine.buyerId === userId)
      rows.push(
        vine.code +
          ' · Заказ: ' +
          vine.orderStatus +
          ' · Оплата: ' +
          vine.payment,
      );
    if (photo && vine.ownerId === userId) {
      if (vine.photo === 'Данные расходятся')
        return { kind: 'conflict', code: vine.code };
      rows.push(vine.code + ' · ' + photoReport(vine));
    }
    if (readName || (!order && !photo)) {
      const fields = [vine.code];
      if (!readName && vine.buyerId === userId)
        fields.push('Заказ: ' + vine.orderStatus, 'Оплата: ' + vine.payment);
      if (readName || vine.ownerId === userId)
        fields.push('Имя: ' + nameFor(vine, userId));
      rows.push(fields.join(' · '));
    }
  }
  if (!rows.length) return { kind: 'denied' };
  if ((order && photo) || readName) return data('summary', rows, registry);
  if (photo) return data('photoStatus', rows, 'Статусы фото');
  if (order) return data('orderStatus', rows, 'Проверка заказа');
  return data('details', rows, registry);
}
