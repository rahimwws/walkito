import { OFFER3_EN } from '../en/offer3';

// TODO-TRANSLATE: English until the translator pass; see ../en/offer3.ts.
// The one plural entry has Russian's forms (`few`, `many`) so the type holds;
// they carry the English words until then.
export const OFFER3_RU = {
  ...OFFER3_EN,
  'offer3.title.trial': {
    one: 'Try it free for [{count} day].',
    few: 'Try it free for [{count} days].',
    many: 'Try it free for [{count} days].',
  },
};
