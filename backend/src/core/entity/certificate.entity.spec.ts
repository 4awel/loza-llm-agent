import type { CertificateProps } from '@/core/entity/props/certificate.props';
import { Certificate } from '@/core/entity/certificate.entity';
import { photoReport } from '@/core/use-case/chat/photo-report';
const props: CertificateProps = {
  code: 'LZ-1',
  buyerId: 'buyer',
  ownerId: null,
  name: 'Анна',
  plateMade: false,
  orderStatus: '',
  payment: '',
  photo: 'Проверено.',
  cabinet: 'удалено',
  telegram: 'доставлено',
  retryAt: null,
};
const vine = new Certificate(props);
describe('Права на имя сертификата', () => {
  it('переходят от дарителя к владельцу при активации', () => {
    expect(vine.canRename('buyer')).toBe(true);
    const active = new Certificate({ ...props, ownerId: 'owner' });
    expect(active.canRename('buyer')).toBe(false);
    expect(active.canRename('owner')).toBe(true);
    expect(vine.canRename('stranger')).toBe(false);
  });
  it('учитывают готовую табличку и отсутствие имени', () => {
    expect(
      new Certificate({ ...props, plateMade: true }).canRename('buyer'),
    ).toBe(false);
    expect(new Certificate({ ...props, name: null }).canRename('buyer')).toBe(
      false,
    );
  });
  it('различает удаление в кабинете и доставку в Telegram', () => {
    expect(photoReport(vine)).toContain(
      'В кабинете: удалено. В Telegram: доставлено.',
    );
  });
});
