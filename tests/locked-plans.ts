import { mock } from 'bun:test';
import assert from 'node:assert/strict';

const track = mock(() => {});
let entitled = false;
mock.module('@/shared/lib/analytics', () => ({ track }));
mock.module('@/entities/purchase/model/store', () => ({ purchases: { entitled: () => entitled } }));
mock.module('@/entities/purchase/model/lapse', () => ({ accessLapsed: () => false }));
mock.module('@/entities/purchase/model/skip', () => ({ paywallSkipped: () => true, subscribeSkipped: () => () => {} }));

const { askForPlans, closePlans, plansAsked, plansRequest } = await import('@/entities/purchase/model/look');

askForPlans('routine', { routine: 'pre_football', title: 'Перед футболом' });
askForPlans('settings');
assert.equal(plansAsked(), true);
assert.deepEqual(plansRequest(), { from: 'routine', title: 'Перед футболом' });
closePlans();
assert.equal(plansRequest(), null);

askForPlans('routine', { exercise: 'heel_raise_plain', title: 'Подъёмы на одной ноге' });
assert.equal(plansRequest()?.title, 'Подъёмы на одной ноге');
closePlans();
for (const routine of ['aching', 'flare']) {
  askForPlans('routine', { routine, title: 'Private label' });
  closePlans();
}
askForPlans('settings');
assert.equal(plansRequest()?.title, undefined);
closePlans();
entitled = true;
askForPlans('session');
assert.equal(plansAsked(), false);
assert.deepEqual(track.mock.calls, [
  ['locked_plans_opened', { from: 'routine', routine: 'pre_football' }],
  ['locked_plans_opened', { from: 'routine', exercise: 'heel_raise_plain' }],
  ['locked_plans_opened', { from: 'routine' }],
  ['locked_plans_opened', { from: 'routine' }],
  ['locked_plans_opened', { from: 'settings' }],
]);
