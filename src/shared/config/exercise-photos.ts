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
    { image: require('@assets/exercise-art/ankle_rocks-1.webp'), sha256: '5f2b1b12074bff5f137c4486a320d334a0da389ca7f751ed336325db60edc265', drawnSide: 'left', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.ankleRocks.step1' },
    { image: require('@assets/exercise-art/ankle_rocks-2.webp'), sha256: 'd650b8dd6b43093b81ffa66191882c1a55b181d0b9123889b8fcf4a8770cdbe5', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.ankleRocks.step2' },
    { image: require('@assets/exercise-art/ankle_rocks-3.webp'), sha256: '357b124fdc4c2b7106549c05f55d4676afb7e7f901d777d7679454d78064f25f', drawnSide: 'left', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.ankleRocks.step3' },
  ],
  balance_pillow: [
    { image: require('@assets/exercise-art/balance_pillow-1.webp'), sha256: '51fe8db2a88d7871478194558ad0e161440e11f332ad0525202475b6e8fb7719', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.balancePillow.step1' },
    { image: require('@assets/exercise-art/balance_pillow-2.webp'), sha256: 'cb0d49217039787f6e212d715a670f4cc5559f6008ef6de0cbd80b3afc593ad0', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.balancePillow.step2' },
    { image: require('@assets/exercise-art/balance_pillow-3.webp'), sha256: 'c62c3bc5b7eb62782d27dbd0b6abad0a849cf3bacac66e68fd05f67fe199e88c', drawnSide: 'left', sideConfidence: 'medium', role: 'hold', cueKey: 'exercises.balancePillow.step3' },
  ],
  band_inversion: [
    { image: require('@assets/exercise-art/band_inversion-1.webp'), sha256: '26cc9beed02d74c9ebec8090a9a488a41e178e4252b13a384d008ed4f5601306', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.bandInversion.step1' },
    { image: require('@assets/exercise-art/band_inversion-2.webp'), sha256: '5846400f6b20466a39734a05ff24bd1025536fed19a680a5f021a269a7c2b728', drawnSide: 'right', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.bandInversion.step2' },
    { image: require('@assets/exercise-art/band_inversion-3.webp'), sha256: '2916da5055b404ff586334a787f939371c6271ce4c7e3aeaffe471332080c5b6', drawnSide: 'right', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.bandInversion.step3' },
  ],
  barefoot_home: [
    { image: require('@assets/exercise-art/barefoot_home-1.webp'), sha256: 'fc16729c3ed0690f4c29fb096c4c8b60042940f41378a4ad7daaacfd4f6184d9', drawnSide: 'none', sideConfidence: 'high', role: 'start', cueKey: 'exercises.barefootHome.step1' },
    { image: require('@assets/exercise-art/barefoot_home-2.webp'), sha256: 'bc59473fcd538b86483b7e5bfa13e3bbe246531af5eefacecb76cc209afb85c5', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.barefootHome.step2' },
    { image: require('@assets/exercise-art/barefoot_home-3.webp'), sha256: '19484e47f4f28ca7163aab77853e69d895b90aa8530e13bbb676b04f8a722eef', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.barefootHome.step3' },
  ],
  big_toe_lift: [
    { image: require('@assets/exercise-art/big_toe_lift-1.webp'), sha256: 'e6f79904b605bc86a672fa685d29dee703241921a329b0bfd1c8c9e367d9a425', drawnSide: 'left', sideConfidence: 'low', role: 'start', cueKey: 'exercises.bigToeLift.step1' },
    { image: require('@assets/exercise-art/big_toe_lift-2.webp'), sha256: '3d4813b9628bd7826d0b3e856c76166fd69e275b7b5ef9a44fbb89d07e58ddc6', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.bigToeLift.step2' },
    { image: require('@assets/exercise-art/big_toe_lift-3.webp'), sha256: 'f64c7f7f0812758540769d163874df3628417d419a1788f48e7192f7dfbefbe2', drawnSide: 'left', sideConfidence: 'low', role: 'end', cueKey: 'exercises.bigToeLift.step3' },
  ],
  breathing_reset: [
    { image: require('@assets/exercise-art/breathing_reset-1.webp'), sha256: '8de0a9e7c05ec165acb1bb80dfddfb90ddf33f71cc255e5c473eebac022fe049', drawnSide: 'none', sideConfidence: 'high', role: 'start', cueKey: 'exercises.breathingReset.step1' },
    { image: require('@assets/exercise-art/breathing_reset-2.webp'), sha256: '2b7ddb341250d5097eab0dcc2b9440992050421764781215a35d444005eb64e4', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.breathingReset.step2' },
    { image: require('@assets/exercise-art/breathing_reset-3.webp'), sha256: '732e13e42fd793f65af50cb50475f219fcb93ca3f5453a167e6bc2cbefea3335', drawnSide: 'none', sideConfidence: 'high', role: 'end', cueKey: 'exercises.breathingReset.step3' },
  ],
  calf_stretch_bent: [
    { image: require('@assets/exercise-art/calf_stretch_bent-1.webp'), sha256: 'c3fc212c536d2e27e4a43c76cafa0a6514f53e9bc928d2ff02ee35dd6d66aa3e', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.calfStretchBent.step1' },
    { image: require('@assets/exercise-art/calf_stretch_bent-2.webp'), sha256: '0fdc14cdddd43cb4902c3585fc012eaaf2f96d95809a8a1007911754003d624d', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.calfStretchBent.step2' },
    { image: require('@assets/exercise-art/calf_stretch_bent-3.webp'), sha256: 'd612c644ee7dd2ba1b0b7bdeaa7dbd0d2994a0ffc912c2715cf7258c167f07cc', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.calfStretchBent.step3' },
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
    { image: require('@assets/exercise-art/heel_raise_towel-1.webp'), sha256: '4f5d53c5c0f7888d718f7888e1249db7e1416a3114506eb6aeab83761370d513', drawnSide: 'left', sideConfidence: 'low', role: 'start', cueKey: 'exercises.heelRaiseTowel.step1' },
    { image: require('@assets/exercise-art/heel_raise_towel-2.webp'), sha256: '4ac4967d2e3233bdba8999ea67348c38ef72699fa806deb923ccfaf202cbfea8', drawnSide: 'left', sideConfidence: 'low', role: 'move', cueKey: 'exercises.heelRaiseTowel.step2' },
    { image: require('@assets/exercise-art/heel_raise_towel-3.webp'), sha256: '62663537d3974d60cae3f62b08493807323999412694ed5a9af9e49adadfc396', drawnSide: 'left', sideConfidence: 'low', role: 'end', cueKey: 'exercises.heelRaiseTowel.step3' },
  ],
  heel_toe_walk: [
    { image: require('@assets/exercise-art/heel_toe_walk-1.webp'), sha256: '7f7b83b9362fa3709f8a503d26eb9b3192ffffb3edd645964f060a95c4fdc85e', drawnSide: 'none', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelToeWalk.step1' },
    { image: require('@assets/exercise-art/heel_toe_walk-2.webp'), sha256: '032ce5e5a184ec27e606d0ac1ba46761c5d40bcb6e016db69175661624af02b0', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelToeWalk.step2' },
    { image: require('@assets/exercise-art/heel_toe_walk-3.webp'), sha256: 'a3a29fa55511bcb4131f87548040961fdcf0172e87c8ca47c1dde5f9667798f2', drawnSide: 'none', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelToeWalk.step3' },
  ],
  hip_abduction: [
    { image: require('@assets/exercise-art/hip_abduction-1.webp'), sha256: '0fb813311fc68afa6cfbcdf5335495405c8fe943a191dd346c0a58018cff7ed2', drawnSide: 'left', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.hipAbduction.step1' },
    { image: require('@assets/exercise-art/hip_abduction-2.webp'), sha256: 'cd92982f521728328ff1f43661f4461e8d9364e531381a6e8eab3531b7495eac', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.hipAbduction.step2' },
    { image: require('@assets/exercise-art/hip_abduction-3.webp'), sha256: 'ce510f87a4b8d532d37418a17ce194a3e8d62800619fee54054f7d6ca268f873', drawnSide: 'left', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.hipAbduction.step3' },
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
    { image: require('@assets/exercise-art/short_foot_double-1.webp'), sha256: 'b8176a31defffab5037bfc4b02bdd27474041eb0884af5f7ffc10fae746f43f5', drawnSide: 'left', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.shortFootDouble.step1' },
    { image: require('@assets/exercise-art/short_foot_double-2.webp'), sha256: '5687630bca4d5769daf21499864ffe29aa3aef990f37e6544ac955de993c04ba', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.shortFootDouble.step2' },
    { image: require('@assets/exercise-art/short_foot_double-3.webp'), sha256: 'e2116197b2a6335e7162514bd016718f0cf76fff89e48e43e4801adb0d95bae9', drawnSide: 'left', sideConfidence: 'medium', role: 'hold', cueKey: 'exercises.shortFootDouble.step3' },
  ],
  short_foot_seated: [
    { image: require('@assets/exercise-art/short_foot_seated-1.webp'), sha256: 'c4a5aa4493db69222224a8535d17e8f5f4a68d19eefec4ef91fa5575d580b3aa', drawnSide: 'left', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.shortFootSeated.step1' },
    { image: require('@assets/exercise-art/short_foot_seated-2.webp'), sha256: 'f9df1896da2da4ae183b3f052cda02dd75aca92716b35f649862e8de8c6b593f', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.shortFootSeated.step2' },
    { image: require('@assets/exercise-art/short_foot_seated-3.webp'), sha256: 'def5a33db90e3bd961d1f43c382f860040be238f9fdc7d2f8718155ed595406e', drawnSide: 'left', sideConfidence: 'medium', role: 'hold', cueKey: 'exercises.shortFootSeated.step3' },
  ],
  short_foot_single: [
    { image: require('@assets/exercise-art/short_foot_single-1.webp'), sha256: '27723ffffd61b0d550be60019171bf93107742e5661da8cc18eb5dd39c77e89c', drawnSide: 'right', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.shortFootSingle.step1' },
    { image: require('@assets/exercise-art/short_foot_single-2.webp'), sha256: 'e6893732c761e293bbc25334230174e8a39ec930d401481b99aef30f3192a08e', drawnSide: 'right', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.shortFootSingle.step2' },
    { image: require('@assets/exercise-art/short_foot_single-3.webp'), sha256: '0c627a55e052fd23ebc235a27bf1e6a33f92a1a11de4bc1db13492731a404a7a', drawnSide: 'right', sideConfidence: 'medium', role: 'hold', cueKey: 'exercises.shortFootSingle.step3' },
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
    { image: require('@assets/exercise-art/toe_spread-1.webp'), sha256: 'e0023ffcc7ddaff28d47e35772a1a44e05d9fd1ac2da6caf2b6ca3e7903f357c', drawnSide: 'right', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.toeSpread.step1' },
    { image: require('@assets/exercise-art/toe_spread-2.webp'), sha256: '588bfdeef709f195637ff104a29532900fd5dc07c938de33e0158b83660e415e', drawnSide: 'right', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.toeSpread.step2' },
    { image: require('@assets/exercise-art/toe_spread-3.webp'), sha256: '1f18ea969e472c0e8d5eeba28d3641d4c7bcf7d31f797491db4aec572fc76872', drawnSide: 'right', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.toeSpread.step3' },
  ],
  towel_scrunch: [
    { image: require('@assets/exercise-art/towel_scrunch-1.webp'), sha256: '7ba812c18527e03618ce316cdb0eb4bdc245ad9613500fe8cddfb9ebbc1933a6', drawnSide: 'left', sideConfidence: 'medium', role: 'start', cueKey: 'exercises.towelScrunch.step1' },
    { image: require('@assets/exercise-art/towel_scrunch-2.webp'), sha256: '6c046ee4c41573c0f3924aafca26913ccace86078aff0dd96ed6cf492ef352c8', drawnSide: 'left', sideConfidence: 'medium', role: 'move', cueKey: 'exercises.towelScrunch.step2' },
    { image: require('@assets/exercise-art/towel_scrunch-3.webp'), sha256: 'd149f503ac448a470e9dfc8a8861e997bf73726dd70cf6842d24b32252d1f3ac', drawnSide: 'left', sideConfidence: 'medium', role: 'end', cueKey: 'exercises.towelScrunch.step3' },
  ],
};

export function stepsFor(exerciseId: string): readonly ExerciseStep[] | null {
  return EXERCISE_PHOTOS[exerciseId] ?? null;
}

export const ROUTINE_STILLS: Readonly<Record<string, ImageSourcePropType>> = {
  at_work: require('@assets/quick/at_work.webp'),
  first_steps: require('@assets/quick/first_steps.webp'),
  flare: require('@assets/quick/flare.webp'),
  morning: require('@assets/quick/morning.webp'),
  post_run: require('@assets/quick/post_run.webp'),
  pre_run: require('@assets/quick/pre_run.webp'),
};
