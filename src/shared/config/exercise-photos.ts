import type { ImageSourcePropType } from 'react-native';

import type { Key } from '@/shared/lib/i18n';

export type StepRole = 'start' | 'move' | 'hold' | 'end' | 'other_side';
export type ExerciseStepKey = Extract<Key, `exercises.${string}.step${number}`>;

export type ExerciseStep = {
  image: ImageSourcePropType | null;
  sha256?: string;
  drawnSide?: 'left' | 'right' | 'both' | 'none';
  sideConfidence?: 'high' | 'medium' | 'low';
  registrationPending?: boolean;
  role: StepRole;
  cueKey: ExerciseStepKey;
};

export const EXERCISE_PHOTOS: Readonly<Record<string, readonly ExerciseStep[]>> = {
  ankle_rocks: [
    { image: require('@assets/exercise-guides/ankle_rocks-start.webp'), sha256: '9361e4c5370843ff5c63e4d00ee5af7538f7295f70d5b5620081a89d8d96a7dd', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.ankleRocks.step1' },
    { image: require('@assets/exercise-guides/ankle_rocks-middle.webp'), sha256: '0257fd9192546d465fb276f712286e856274794ce37f6029cf917fa530c94866', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.ankleRocks.step2' },
    { image: require('@assets/exercise-guides/ankle_rocks.webp'), sha256: '7faef810b60db31fc951b5fe58bc11b5c8463356704047e1d9c7013d874e08de', drawnSide: 'right', sideConfidence: 'high', role: 'end', cueKey: 'exercises.ankleRocks.step3' },
  ],
  balance_pillow: [
    { image: require('@assets/exercise-art/balance_pillow-1.webp'), sha256: '51fe8db2a88d7871478194558ad0e161440e11f332ad0525202475b6e8fb7719', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.balancePillow.step1' },
    { image: require('@assets/exercise-art/balance_pillow-2.webp'), sha256: 'cb0d49217039787f6e212d715a670f4cc5559f6008ef6de0cbd80b3afc593ad0', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.balancePillow.step2' },
    { image: require('@assets/exercise-art/balance_pillow-3.webp'), sha256: 'c62c3bc5b7eb62782d27dbd0b6abad0a849cf3bacac66e68fd05f67fe199e88c', drawnSide: 'left', sideConfidence: 'medium', role: 'hold', cueKey: 'exercises.balancePillow.step3' },
  ],
  band_inversion: [
    { image: require('@assets/exercise-guides/band_inversion-start.webp'), sha256: 'c3106da43fb49c43743d4aff478d0a55de6f81d44239d486821ba1778e273e4c', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.bandInversion.step1' },
    { image: require('@assets/exercise-guides/band_inversion-middle.webp'), sha256: '229036a088e0120fa3925e7d62ed54c46069f28d25d0be66ae97a96bb1e151bc', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.bandInversion.step2' },
    { image: require('@assets/exercise-guides/band_inversion.webp'), sha256: '38e509c2d61b001587e15a4fc486307fc5ed73b595fb30c1ceb7b30127f9e4c6', drawnSide: 'right', sideConfidence: 'high', role: 'end', cueKey: 'exercises.bandInversion.step3' },
  ],
  barefoot_home: [
    { image: require('@assets/exercise-art/barefoot_home-1.webp'), sha256: 'fc16729c3ed0690f4c29fb096c4c8b60042940f41378a4ad7daaacfd4f6184d9', drawnSide: 'none', sideConfidence: 'high', role: 'start', cueKey: 'exercises.barefootHome.step1' },
    { image: require('@assets/exercise-art/barefoot_home-2.webp'), sha256: 'bc59473fcd538b86483b7e5bfa13e3bbe246531af5eefacecb76cc209afb85c5', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.barefootHome.step2' },
    { image: require('@assets/exercise-art/barefoot_home-3.webp'), sha256: '19484e47f4f28ca7163aab77853e69d895b90aa8530e13bbb676b04f8a722eef', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.barefootHome.step3' },
  ],
  big_toe_lift: [
    { image: require('@assets/exercise-guides/big_toe_lift-start.webp'), sha256: '13010028f9db37542b4f9d4f0d79d5a1d1d362c6063808f82e7782b7a7b80f4f', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.bigToeLift.step1' },
    { image: require('@assets/exercise-guides/big_toe_lift-middle.webp'), sha256: '831d575530bb23164c7ff1be5239c64c3b4b63bdce774e472385a8c2cee6af7c', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.bigToeLift.step2' },
    { image: require('@assets/exercise-guides/big_toe_lift.webp'), sha256: '97151e338383e0cb200ef4fa1dc0a58ae541f6ef9b86006ff15516d3e664cf03', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.bigToeLift.step3' },
  ],
  breathing_reset: [
    { image: require('@assets/exercise-art/breathing_reset-1.webp'), sha256: '8de0a9e7c05ec165acb1bb80dfddfb90ddf33f71cc255e5c473eebac022fe049', drawnSide: 'none', sideConfidence: 'high', role: 'start', cueKey: 'exercises.breathingReset.step1' },
    { image: require('@assets/exercise-art/breathing_reset-2.webp'), sha256: '2b7ddb341250d5097eab0dcc2b9440992050421764781215a35d444005eb64e4', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.breathingReset.step2' },
    { image: require('@assets/exercise-art/breathing_reset-3.webp'), sha256: '732e13e42fd793f65af50cb50475f219fcb93ca3f5453a167e6bc2cbefea3335', drawnSide: 'none', sideConfidence: 'high', role: 'end', cueKey: 'exercises.breathingReset.step3' },
  ],
  calf_stretch_bent: [
    { image: require('@assets/exercise-guides/calf_stretch_bent-start.webp'), sha256: 'bc55d117bab1692d41916105a3b8ccfac1dbb98394bad3d0987559d557b85711', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.calfStretchBent.step1' },
    { image: require('@assets/exercise-guides/calf_stretch_bent-middle.webp'), sha256: 'd7411d5863a972b9ee1202665ce571acc6b1185343d445210bd776f76ee463df', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.calfStretchBent.step2' },
    { image: require('@assets/exercise-guides/calf_stretch_bent.webp'), sha256: 'fd53696632dadb681586837fb56b9ada677f40c91c38f5bbfbda99333932d9a8', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.calfStretchBent.step3' },
  ],
  calf_stretch_straight: [
    { image: require('@assets/exercise-art/calf_stretch_straight-1.webp'), sha256: '6b5a501932341f8f25cb843571c520b95f6345bb6e63d83e5c5f19874595770d', drawnSide: 'both', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.calfStretchStraight.step1' },
    { image: require('@assets/exercise-art/calf_stretch_straight-2.webp'), sha256: '2999983ff65c7a3475190972b7fe05657d0fe3be47c94c67377b635bb8ff4e8e', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.calfStretchStraight.step2' },
    { image: require('@assets/exercise-art/calf_stretch_straight-3.webp'), sha256: '06d837b76029758ff3883f1073c2b6b53c324f0a229bd16df0007ff7c46bcbc3', drawnSide: 'left', sideConfidence: 'low', role: 'hold', cueKey: 'exercises.calfStretchStraight.step3' },
  ],
  eyes_closed_stand: [
    { image: require('@assets/exercise-art/eyes_closed_stand-1.webp'), sha256: '090535ee49a3c6d17623ddd648eef413dd32eaef91caf5878477c4a37e2dcc55', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.eyesClosedStand.step1' },
    { image: require('@assets/exercise-art/eyes_closed_stand-2.webp'), sha256: 'dbba46e3bf1764eac5c07ff671a18bafafd6dfa7b44821b07b25cef9a4d98a07', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.eyesClosedStand.step2' },
    { image: require('@assets/exercise-art/eyes_closed_stand-3.webp'), sha256: '3db12b3c5134f9a7c6f855c21577b6f955712990b7258e1d7d63040f6a76b088', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.eyesClosedStand.step3' },
  ],
  fascia_stretch: [
    { image: require('@assets/exercise-art/fascia_stretch-1.webp'), sha256: '28571150636252a346311910c93c58b4e443819b8ae2e754dc42ef81d2379422', drawnSide: 'left', sideConfidence: 'low', role: 'start', cueKey: 'exercises.fasciaStretch.step1' },
    { image: require('@assets/exercise-art/fascia_stretch-2.webp'), sha256: '61451d9dd9bb47d547795e994c93fb89e15e8c45d3fb9429bd726bfaeab65385', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.fasciaStretch.step2' },
    { image: require('@assets/exercise-art/fascia_stretch-3.webp'), sha256: '41c2a09750b59c39160591a4c7d4046af4f9f7f5795972cb62b30c0afc1b2aaa', drawnSide: 'left', sideConfidence: 'low', role: 'hold', cueKey: 'exercises.fasciaStretch.step3' },
  ],
  foot_roll: [
    { image: require('@assets/exercise-art/foot_roll-1.webp'), sha256: 'a1c49b93f7d154e5be7f92ca6aac7b4d5832c5fdca3f76dc3b55649e9e80b35c', drawnSide: 'left', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.footRoll.step1' },
    { image: require('@assets/exercise-art/foot_roll-2.webp'), sha256: 'f2edc2740b9c31eb924b28a1da5a78c3fe163974306bf6b606b841005bb14a45', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.footRoll.step2' },
    { image: require('@assets/exercise-art/foot_roll-3.webp'), sha256: '09f2b770a2de360ecf7d68daca0ae1a11d2736c39f3a1dbf2ed46c095be95ea0', drawnSide: 'left', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.footRoll.step3' },
  ],
  heel_drop_straight: [
    { image: require('@assets/exercise-art/heel_drop_straight-1.webp'), sha256: '00bc6a67b0888360ab668e5d4486304b29d8b81234c059972be59f8d1cdc11cc', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelDropStraight.step1' },
    { image: require('@assets/exercise-art/heel_drop_straight-2.webp'), sha256: '17e3b201a710202c368262c419e94a19f11482e56b598def0361954baad5d949', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.heelDropStraight.step2' },
    { image: require('@assets/exercise-art/heel_drop_straight-3.webp'), sha256: '2a2bbf425b3a8d3f05ddec4d5a458e9e5b0f1fec4d62110866c4a462ec443c74', drawnSide: 'left', sideConfidence: 'low', role: 'end', cueKey: 'exercises.heelDropStraight.step3' },
  ],
  heel_raise_double: [
    { image: require('@assets/exercise-art/heel_raise_double-1.webp'), sha256: '3a21db07391df80b3e8002c50709a637d101f6fd041a62402c5d18b076ea46dc', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseDouble.step1' },
    { image: require('@assets/exercise-art/heel_raise_double-2.webp'), sha256: 'ae6c3d8a2dcc8fba5feebd23aae10d544c28421adca4f176c9f415a21d0954bf', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseDouble.step2' },
    { image: require('@assets/exercise-art/heel_raise_double-3.webp'), sha256: '5ba71636f9597e478b36ced7e6646ed3d1fae84f5f56281a71e716c53893ba68', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelRaiseDouble.step3' },
  ],
  heel_raise_hold: [
    { image: require('@assets/exercise-art/heel_raise_hold-1.webp'), sha256: '90706e531ccd7c5f16048a389a9806eaea1fd64c181c8a911b6b0f8ea6aab46a', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseHold.step1' },
    { image: require('@assets/exercise-art/heel_raise_hold-2.webp'), sha256: '4b94d186438dd213449b13a06b0d503e5c982dd85d53fcf5298cfee303fe32b9', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseHold.step2' },
    { image: require('@assets/exercise-art/heel_raise_hold-3.webp'), sha256: '4d5557898c07ba8bac43c5b1a12c58211da3b1b393647cc08e44897d282d167c', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.heelRaiseHold.step3' },
  ],
  heel_raise_plain: [
    { image: require('@assets/exercise-art/heel_raise_plain-1.webp'), sha256: '3d58f6f50b3075bffa365b8637c738a70290d0c0ac4590b1f0834514cd60382d', drawnSide: 'right', sideConfidence: 'low', role: 'start', cueKey: 'exercises.heelRaisePlain.step1' },
    { image: require('@assets/exercise-art/heel_raise_plain-2.webp'), sha256: 'f0547ebf2edab836ac5bb9145bd0aa71a90a5aacefb6ca6e7a1f18bc4727e9ca', drawnSide: 'right', sideConfidence: 'low', role: 'move', cueKey: 'exercises.heelRaisePlain.step2' },
    { image: require('@assets/exercise-art/heel_raise_plain-3.webp'), sha256: 'a74d293e6fca004de5c739a7695c21d4c42beca971265af5a1e2a8f2c2df36fe', drawnSide: 'right', sideConfidence: 'low', role: 'hold', cueKey: 'exercises.heelRaisePlain.step3' },
  ],
  heel_raise_seated: [
    { image: require('@assets/exercise-art/heel_raise_seated-1.webp'), sha256: 'a45e5f8fcb5910ec9f98ace1fdea5a77c7db63fe045a4eee03258c69cdc10f25', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseSeated.step1' },
    { image: require('@assets/exercise-art/heel_raise_seated-2.webp'), sha256: '46591af0c8b32eeca97c8127561fde0594ce9e002facf09b531eabf0f3b88593', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseSeated.step2' },
    { image: require('@assets/exercise-art/heel_raise_seated-3.webp'), sha256: 'e8f1dc1b4860365221cee359d2b37447de76f0d5067a0792f26112f0986d2e5c', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelRaiseSeated.step3' },
  ],
  heel_raise_towel: [
    { image: require('@assets/exercise-guides/heel_raise_towel-start.webp'), sha256: 'e6d7a301b553e619ed28f1628f101d6e882ae3f192f016e111a44c3e738ea8df', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseTowel.step1' },
    { image: require('@assets/exercise-guides/heel_raise_towel-middle.webp'), sha256: '04d9d28f20005d03b8ac4ccc4a4125fccda7b3c5210a2cb3c7cacad9a4da3a0d', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseTowel.step2' },
    { image: require('@assets/exercise-guides/heel_raise_towel.webp'), sha256: '64cc77a11e0b1e6683bb660ccab6b8ee9f36db207ab86142c0fd75e1f1e5a928', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelRaiseTowel.step3' },
  ],
  heel_toe_walk: [
    { image: require('@assets/exercise-art/heel_toe_walk-1.webp'), sha256: '7f7b83b9362fa3709f8a503d26eb9b3192ffffb3edd645964f060a95c4fdc85e', drawnSide: 'none', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelToeWalk.step1' },
    { image: require('@assets/exercise-art/heel_toe_walk-2.webp'), sha256: '032ce5e5a184ec27e606d0ac1ba46761c5d40bcb6e016db69175661624af02b0', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelToeWalk.step2' },
    { image: require('@assets/exercise-art/heel_toe_walk-3.webp'), sha256: 'a3a29fa55511bcb4131f87548040961fdcf0172e87c8ca47c1dde5f9667798f2', drawnSide: 'none', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelToeWalk.step3' },
  ],
  hip_abduction: [
    { image: require('@assets/exercise-guides/hip_abduction-start.webp'), sha256: 'ef6495ad35fd9673c2aad7ef06cabb62059acad501390687ff39921b16c64b24', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.hipAbduction.step1' },
    { image: require('@assets/exercise-guides/hip_abduction-middle.webp'), sha256: 'f9ab4008c68cc10eb835d7199816018b5f19b3af8b7ae575c670549b9b4ff3b3', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.hipAbduction.step2' },
    { image: require('@assets/exercise-guides/hip_abduction.webp'), sha256: '937bffffaabed1b04a3d02befe4ae40d06541c7d8b6abe6e3284cafafd9c8bb6', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.hipAbduction.step3' },
  ],
  knee_to_wall: [
    { image: require('@assets/exercise-art/knee_to_wall-1.webp'), sha256: 'fb73e45ced9b266923482ad6f99e20f83c66827b08cbac6f8a63c04e8a0928e8', drawnSide: 'right', sideConfidence: 'low', role: 'start', cueKey: 'exercises.kneeToWall.step1' },
    { image: require('@assets/exercise-art/knee_to_wall-2.webp'), sha256: '81aca5c0d251fe3ccb136d54cb52f4ec9fe6fdbbc5c290af85ed69df35b4374c', drawnSide: 'right', sideConfidence: 'low', role: 'move', cueKey: 'exercises.kneeToWall.step2' },
    { image: require('@assets/exercise-art/knee_to_wall-3.webp'), sha256: '7224f3e0653cd763dc9dcea670aa39df7150ac0fb34adebf25cf6948da1e37a8', drawnSide: 'right', sideConfidence: 'low', role: 'end', cueKey: 'exercises.kneeToWall.step3' },
  ],
  pogo_hops: [
    { image: require('@assets/exercise-art/pogo_hops-1.webp'), sha256: '467f83367d70db918c3cf7b4f5721c78e448f9001bd57858bca87f112e87bb50', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.pogoHops.step1' },
    { image: require('@assets/exercise-art/pogo_hops-2.webp'), sha256: '34130b853a01829e0012a806cffb03246690903db4b02d5c10c0a307d0125c18', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.pogoHops.step2' },
    { image: require('@assets/exercise-art/pogo_hops-3.webp'), sha256: 'c91d8ceb652fd68c6827582c196166d9b2ff0de116703cca3ef031833b376163', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.pogoHops.step3' },
  ],
  retest_calf_raise: [
    { image: require('@assets/exercise-art/retest_calf_raise-1.webp'), sha256: 'e4d4bb24af749a002bb11e12b0e533be6bbdab98f2d278a32957eb4777e859f2', drawnSide: 'left', sideConfidence: 'low', role: 'start', cueKey: 'exercises.retestCalfRaise.step1' },
    { image: require('@assets/exercise-art/retest_calf_raise-2.webp'), sha256: '085fb53b4edd5121508fb7f88ffe521adb2c218edc86214332fc3d321feb8ff4', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.retestCalfRaise.step2' },
    { image: require('@assets/exercise-art/retest_calf_raise-3.webp'), sha256: '5e5ced86613f95ed00123808a36b2a0015dc939ef4add7bd14b9247273ec2279', drawnSide: 'left', sideConfidence: 'low', role: 'hold', cueKey: 'exercises.retestCalfRaise.step3' },
  ],
  short_foot_double: [
    { image: require('@assets/exercise-guides/short_foot_double-start.webp'), sha256: 'c90bd6dc8a24307d73a7516138c0096d248daa1f8fb44d46fb14d234b8462318', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.shortFootDouble.step1' },
    { image: require('@assets/exercise-guides/short_foot_double-middle.webp'), sha256: '9d319eb34f75667adeebd57fddf6f5a7c9d06d24f328f1b30ed820e480bb6753', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.shortFootDouble.step2' },
    { image: require('@assets/exercise-guides/short_foot_double.webp'), sha256: 'c5636a351b95b06f228cf3b329d4d958c0e0f18f0ecad9e8fd3e979d298cbcf5', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.shortFootDouble.step3' },
  ],
  short_foot_seated: [
    { image: require('@assets/exercise-guides/short_foot_seated-start.webp'), sha256: '1daea5e513c01f5f05770ecfd52ee0ddd3329b9bf404a6d24a3c52695484fa0c', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.shortFootSeated.step1' },
    { image: require('@assets/exercise-guides/short_foot_seated-middle.webp'), sha256: '06f1bb5d1267f0d061c95ced426ce8cc67db175f473326fd043960c8efdea5cf', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.shortFootSeated.step2' },
    { image: require('@assets/exercise-guides/short_foot_seated.webp'), sha256: 'c4684ecd6bce534a367e11c938a4bcab8ccaf7a789090152fa276c2bb4e9316e', drawnSide: 'left', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.shortFootSeated.step3' },
  ],
  short_foot_single: [
    { image: require('@assets/exercise-guides/short_foot_single-start.webp'), sha256: '29e9df3a99836d100dc0b798fcd6670a2572f28b7428d96877a93bb793988021', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.shortFootSingle.step1' },
    { image: require('@assets/exercise-guides/short_foot_single-middle.webp'), sha256: 'ddd47188d3e36d237e213b06f8eb8024bfd523780ee15eab468f2020f934ba9a', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.shortFootSingle.step2' },
    { image: require('@assets/exercise-guides/short_foot_single.webp'), sha256: '7c7f23fc0a82115aee596ee8a929758edda763396408e66f00f3d60deec26659', drawnSide: 'left', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.shortFootSingle.step3' },
  ],
  single_leg_hold: [
    { image: require('@assets/exercise-art/single_leg_hold-1.webp'), sha256: 'c7c5bf05ec3a2d271cc8faf099ee178ece4d3222d286433bda5dec0b5f90bb7b', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.singleLegHold.step1' },
    { image: require('@assets/exercise-art/single_leg_hold-2.webp'), sha256: '209282ae7179d1f972f068fe7867c637f0ef6a7d4f28098046f7b5f4f8af9521', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.singleLegHold.step2' },
    { image: require('@assets/exercise-art/single_leg_hold-3.webp'), sha256: 'be609f2c68969670ad397095e57e0b6b8d9417af1ed387cc5493f7d081b0d4a4', drawnSide: 'left', sideConfidence: 'low', role: 'hold', cueKey: 'exercises.singleLegHold.step3' },
  ],
  sole_massage: [
    { image: require('@assets/exercise-art/sole_massage-1.webp'), sha256: '22c503af605c08ea87c783e0d2cd35cd0d7750a9d91554df191216cd7ce18fc0', drawnSide: 'right', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.soleMassage.step1' },
    { image: require('@assets/exercise-art/sole_massage-2.webp'), sha256: '57ee0a6e0740500f4d09135dd66b46a7de74c4ee9862e03f1ad983588298158c', drawnSide: 'right', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.soleMassage.step2' },
    { image: require('@assets/exercise-art/sole_massage-3.webp'), sha256: '57d2baa98097e173336fa01ce2318e809a8d39648b5f3e0ee115425355fee433', drawnSide: 'right', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.soleMassage.step3' },
  ],
  step_down: [
    { image: require('@assets/exercise-art/step_down-1.webp'), sha256: '73c0c7cd672e94c8eff673029672ac04a7e6628e0599a53b2f4fdfbb1dcd6ae2', drawnSide: 'both', sideConfidence: 'low', role: 'start', cueKey: 'exercises.stepDown.step1' },
    { image: require('@assets/exercise-art/step_down-2.webp'), sha256: '9acd5ef9ba9668f31c26cd0dd7bcacb95f82eb18e1df3a150eb348fa55bceb72', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.stepDown.step2' },
    { image: require('@assets/exercise-art/step_down-3.webp'), sha256: '63096a445b7bafccd64e0c7e996601ed4531ec6f2f19731b270e4f0208ba9ddd', drawnSide: 'left', sideConfidence: 'low', role: 'end', cueKey: 'exercises.stepDown.step3' },
  ],
  tibialis_raise: [
    { image: require('@assets/exercise-art/tibialis_raise-1.webp'), sha256: '9ba8f2158000aff3cc2f35be714895c33380bda2ba599934d1aa69a9137fb0ea', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.tibialisRaise.step1' },
    { image: require('@assets/exercise-art/tibialis_raise-2.webp'), sha256: '8ff7f8bf9b0933613e3a3cafdd194d887bee23dc5bf41f0b9f4d1c57231d2f9f', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.tibialisRaise.step2' },
    { image: require('@assets/exercise-art/tibialis_raise-3.webp'), sha256: '1ceca1f47e6728a660fd64b46e75b7a006a34edbfaa70263be7beac400924be9', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.tibialisRaise.step3' },
  ],
  toe_spread: [
    { image: require('@assets/exercise-guides/toe_spread-start.webp'), sha256: '24ba706e41ed98ff8bb4d4ffc82e7229b225738b70635ecaae8386a3602bd2f2', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.toeSpread.step1' },
    { image: require('@assets/exercise-guides/toe_spread-middle.webp'), sha256: 'd07436c3b020e98681527583cd5ff0716b550e21f940bfd084969f0d2c1afc62', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.toeSpread.step2' },
    { image: require('@assets/exercise-guides/toe_spread.webp'), sha256: 'e575f40fda89fc3042b38d1c7292f218502476ca0f30167f5b9f0f2cd545f3bc', drawnSide: 'right', sideConfidence: 'high', role: 'end', cueKey: 'exercises.toeSpread.step3' },
  ],
  towel_scrunch: [
    { image: require('@assets/exercise-art/towel_scrunch-1.webp'), sha256: '7ba812c18527e03618ce316cdb0eb4bdc245ad9613500fe8cddfb9ebbc1933a6', drawnSide: 'left', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.towelScrunch.step1' },
    { image: require('@assets/exercise-art/towel_scrunch-2.webp'), sha256: '6c046ee4c41573c0f3924aafca26913ccace86078aff0dd96ed6cf492ef352c8', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.towelScrunch.step2' },
    { image: require('@assets/exercise-art/towel_scrunch-3.webp'), sha256: 'd149f503ac448a470e9dfc8a8861e997bf73726dd70cf6842d24b32252d1f3ac', drawnSide: 'left', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.towelScrunch.step3' },
  ],
  heel_raise_step: [
    { image: require('@assets/exercise-guides/heel_raise_step-start.webp'), sha256: 'e36d3003b5f2db3f4df6c280e9bea30906167d74dcf3dafe4e8efe5fc9eaf9b2', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseStep.step1' },
    { image: require('@assets/exercise-guides/heel_raise_step-middle.webp'), sha256: 'c3ed847cf8add2f3206e8aebd60d5541bff139667aea37d29a931686b09b6ee9', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseStep.step2' },
    { image: require('@assets/exercise-guides/heel_raise_step.webp'), sha256: 'b161de82615c69c53d98250c08e280c6d2bac63e0ee721b0b1af02302a158405', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelRaiseStep.step3' },
  ],
  big_toe_press: [
    { image: require('@assets/exercise-guides/big_toe_press-start.webp'), sha256: '2487c56437fe299e4ea05b9d665e410d2c807116817f25d60772cf097d1055a3', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.bigToePress.step1' },
    { image: require('@assets/exercise-guides/big_toe_press-middle.webp'), sha256: '21a936f467437b5ee0a035eea040c4d96cb09e1bae977cc6abb97d08d1808d25', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.bigToePress.step2' },
    { image: require('@assets/exercise-guides/big_toe_press.webp'), sha256: '1e2414a4a126ee7c81e22ae61c953b22bc9cf2d68b0a8fe3d4e9d7b1e7fea7eb', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.bigToePress.step3' },
  ],
  march_heel_raise: [
    { image: require('@assets/exercise-guides/march_heel_raise-start.webp'), sha256: '469b169f4a2991a8cf97dc395e8b027746b5095709696373cd52733baec1dde4', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.marchHeelRaise.step1' },
    { image: require('@assets/exercise-guides/march_heel_raise-middle.webp'), sha256: '5b52042044b8a07f5574f7495f5a771b3b89e3ef6a3ac1d97d1c1eb3dc8db6c1', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.marchHeelRaise.step2' },
    { image: require('@assets/exercise-guides/march_heel_raise.webp'), sha256: 'fea2829f85eb3efe2928f0846231dbd56a6ace668caa388afd8623130ae73f39', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.marchHeelRaise.step3' },
  ],
  split_squat: [
    { image: require('@assets/exercise-guides/split_squat-start.webp'), sha256: '8319f52571596b1eb2fe0ff1d0822f3282207c793cc92bf4ef126a24b83a3762', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.splitSquat.step1' },
    { image: require('@assets/exercise-guides/split_squat-middle.webp'), sha256: 'af344a883a87725efd35cf4977e61aa915f1a91c7ab5703ec8c072319a1e72f5', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.splitSquat.step2' },
    { image: require('@assets/exercise-guides/split_squat.webp'), sha256: '3c6e1f2defe2170ad6b3177bca36b29a0b66e6294a0cff06ced5ba2b87b45fe9', drawnSide: 'right', sideConfidence: 'high', role: 'end', cueKey: 'exercises.splitSquat.step3' },
  ],
  side_hop_hold: [
    { image: require('@assets/exercise-guides/side_hop_hold-start.webp'), sha256: '1c6f5d8941e7225a419e1fcd65be93047d6721ffbaa6469f40f3af58fbe6f81a', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.sideHopHold.step1' },
    { image: require('@assets/exercise-guides/side_hop_hold-middle.webp'), sha256: '1b4569cefb0a66b049f9281abc224e29563190eefe37922f3771568f3d797a26', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.sideHopHold.step2' },
    { image: require('@assets/exercise-guides/side_hop_hold.webp'), sha256: 'ddd2d9166e7ff1717986315467a34e3bcb8dd7852dadbc97791c0d603d8d65e2', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.sideHopHold.step3' },
  ],
  star_reach: [
    { image: require('@assets/exercise-guides/star_reach-start.webp'), sha256: '7d60ddc204b14f176ee68511dc9b4c05867ae04f5fd8f24accef0cda01887f1b', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.starReach.step1' },
    { image: require('@assets/exercise-guides/star_reach-middle.webp'), sha256: '481143bb0eaaa5925003c207bf50769a8ccc7f7f5e54e5c53d78833eeee234cf', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.starReach.step2' },
    { image: require('@assets/exercise-guides/star_reach.webp'), sha256: 'b6dc781d8b826ed0d1decfdc855d168827755df4e82437d62d3e2681b9062690', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.starReach.step3' },
  ],
  split_step: [
    { image: require('@assets/exercise-guides/split_step-start.webp'), sha256: '7f173d45e989b59349970a520baf76a9a949ff0e65767f4647197b7a69e312a4', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.splitStep.step1' },
    { image: require('@assets/exercise-guides/split_step-middle.webp'), sha256: '96ce8f49ba8f63a0b38a185bf3a544c2d32e987e030aa3c80907727eb8208e45', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.splitStep.step2' },
    { image: require('@assets/exercise-guides/split_step.webp'), sha256: '1052e149bedca00e12a929cc1ee6d184290e1c77639612c2e5c7ed68e54649a0', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.splitStep.step3' },
  ],
};

export function stepsFor(exerciseId: string): readonly ExerciseStep[] | null {
  return EXERCISE_PHOTOS[exerciseId] ?? null;
}

export const ROUTINE_STILLS: Readonly<Record<string, ImageSourcePropType>> = {
  pre_gym: require('@assets/quick/pre_gym.jpg'),
  pre_football: require('@assets/quick/pre_football.jpg'),
  pre_tennis: require('@assets/quick/pre_tennis.jpg'),
  strength: require('@assets/quick/strength.jpg'),
  at_work: require('@assets/quick/at_work.webp'),
  first_steps: require('@assets/quick/first_steps.webp'),
  flare: require('@assets/quick/flare.webp'),
  morning: require('@assets/quick/morning.webp'),
  post_run: require('@assets/quick/post_run.webp'),
  pre_run: require('@assets/quick/pre_run.webp'),
};
