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
    { image: require('@assets/exercise-guides/balance_pillow-start.webp'), sha256: 'a65e7826c59bd1bfa99d979c71fee9c276068cc28d25d5f0c2939a66670ab294', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.balancePillow.step1' },
    { image: require('@assets/exercise-guides/balance_pillow-middle.webp'), sha256: '63042bf9b95a396bb4ba7152e3300a06a7af39e9b0c1afbe4fec372759764182', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.balancePillow.step2' },
    { image: require('@assets/exercise-guides/balance_pillow.webp'), sha256: 'e16228096fc52089de376504dab554095b3b9d60a44c70ae608ee7fc71b063ae', drawnSide: 'left', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.balancePillow.step3' },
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
    { image: require('@assets/exercise-guides/breathing_reset-start.webp'), sha256: 'cec368452cc51dc24a83ccee42cf47c81e49d66501a879274b318533cc347226', drawnSide: 'none', sideConfidence: 'high', role: 'start', cueKey: 'exercises.breathingReset.step1' },
    { image: require('@assets/exercise-guides/breathing_reset-middle.webp'), sha256: 'cb1f11c162fe76eea0769440ec327f3bfdad2288ef91f87170f21e9fdba13e9d', drawnSide: 'none', sideConfidence: 'high', role: 'move', cueKey: 'exercises.breathingReset.step2' },
    { image: require('@assets/exercise-guides/breathing_reset.webp'), sha256: 'c3a05b0dd104eb6beb2e62b1157ebda8f62561c5ff93b677002af82e3bd51a51', drawnSide: 'none', sideConfidence: 'high', role: 'end', cueKey: 'exercises.breathingReset.step3' },
  ],
  calf_stretch_bent: [
    { image: require('@assets/exercise-guides/calf_stretch_bent-start.webp'), sha256: 'bc55d117bab1692d41916105a3b8ccfac1dbb98394bad3d0987559d557b85711', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.calfStretchBent.step1' },
    { image: require('@assets/exercise-guides/calf_stretch_bent-middle.webp'), sha256: 'd7411d5863a972b9ee1202665ce571acc6b1185343d445210bd776f76ee463df', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.calfStretchBent.step2' },
    { image: require('@assets/exercise-guides/calf_stretch_bent.webp'), sha256: 'fd53696632dadb681586837fb56b9ada677f40c91c38f5bbfbda99333932d9a8', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.calfStretchBent.step3' },
  ],
  calf_stretch_straight: [
    { image: require('@assets/exercise-guides/calf_stretch_straight-start.webp'), sha256: 'f7ed8c02196c3c58360a33ac50836e26f38ae416ecb4779c20a1c348528d0a07', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.calfStretchStraight.step1' },
    { image: require('@assets/exercise-guides/calf_stretch_straight-middle.webp'), sha256: 'd77ddfd74d7041b66f0a6e6594d96355e6ec813754efbb4002f1f0e3784879ab', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.calfStretchStraight.step2' },
    { image: require('@assets/exercise-guides/calf_stretch_straight.webp'), sha256: 'a9d3c4fdeb91e356d2d345cab836852f5e6123df1677924aff9b767f4440c88c', drawnSide: 'right', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.calfStretchStraight.step3' },
  ],
  eyes_closed_stand: [
    { image: require('@assets/exercise-covers/eyes_closed_stand.webp'), sha256: '2d0511459c004b65fe3f5d30a642267e4d646ad084bc91715f228e2fa93488d6', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.eyesClosedStand.step1' },
    { image: require('@assets/exercise-covers/eyes_closed_stand.webp'), sha256: '2d0511459c004b65fe3f5d30a642267e4d646ad084bc91715f228e2fa93488d6', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.eyesClosedStand.step2' },
    { image: require('@assets/exercise-covers/eyes_closed_stand.webp'), sha256: '2d0511459c004b65fe3f5d30a642267e4d646ad084bc91715f228e2fa93488d6', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.eyesClosedStand.step3' },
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
    { image: require('@assets/exercise-guides/heel_drop_straight-raised.webp'), sha256: '86baf8f9334098664c050b93efdf20cf86be0e70c939950a6833adf6d813eb6d', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelDropStraight.step1' },
    { image: require('@assets/exercise-guides/heel_drop_straight-middle.webp'), sha256: 'c4d9dde0efbfc3d691dbf97cea3855689e451b8fa6e554c5f6398bfc757b7c52', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelDropStraight.step2' },
    { image: require('@assets/exercise-guides/heel_drop_straight.webp'), sha256: 'cf8aa0ec6967033160c9bcc99228b7d6214f4b52318a0a8bc8029c359783691c', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelDropStraight.step3' },
  ],
  heel_raise_double: [
    { image: require('@assets/exercise-guides/heel_raise_double-start.webp'), sha256: 'ff8f85255ab530393b0d8bbc4d957e9e1c1cdc3c7d840e0dcda4e26283639e09', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseDouble.step1' },
    { image: require('@assets/exercise-guides/heel_raise_double-middle.webp'), sha256: '0a998296c0824f2818ae650bdd582fa0b6792a426adb899d2e6a534b1fb70b8b', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseDouble.step2' },
    { image: require('@assets/exercise-guides/heel_raise_double.webp'), sha256: '6c45204f834d615e3a8babd3aa04093b93dc356f1fc7678823c9e767a675ec22', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelRaiseDouble.step3' },
  ],
  heel_raise_hold: [
    { image: require('@assets/exercise-art/heel_raise_hold-1.webp'), sha256: '90706e531ccd7c5f16048a389a9806eaea1fd64c181c8a911b6b0f8ea6aab46a', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseHold.step1' },
    { image: require('@assets/exercise-art/heel_raise_hold-2.webp'), sha256: '4b94d186438dd213449b13a06b0d503e5c982dd85d53fcf5298cfee303fe32b9', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseHold.step2' },
    { image: require('@assets/exercise-art/heel_raise_hold-3.webp'), sha256: '4d5557898c07ba8bac43c5b1a12c58211da3b1b393647cc08e44897d282d167c', drawnSide: 'both', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.heelRaiseHold.step3' },
  ],
  heel_raise_plain: [
    { image: require('@assets/exercise-guides/heel_raise_plain-start.webp'), sha256: '89b2871bd2ab5945899d69e4a34e8b7360a46902a2977fb1c72897d8a8ba459d', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaisePlain.step1' },
    { image: require('@assets/exercise-guides/heel_raise_plain-middle.webp'), sha256: '6824b540da90fe33a836ad03cd1715d7117d7c5580c3ad491a1204eeb223538d', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaisePlain.step2' },
    { image: require('@assets/exercise-guides/heel_raise_plain.webp'), sha256: '64f9956d4c8fc89160dd2a00a017faf3e6a7db9797932c7c56fe842e31c7c6e3', drawnSide: 'left', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.heelRaisePlain.step3' },
  ],
  heel_raise_seated: [
    { image: require('@assets/exercise-guides/heel_raise_seated-start.webp'), sha256: 'fdb5224c23763099fc500b37484d49f3f9e237c6b8b8b342864b4d12c2465ff9', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.heelRaiseSeated.step1' },
    { image: require('@assets/exercise-guides/heel_raise_seated-middle.webp'), sha256: '1bc2bbe0e156926f9bce7a05fb321fff28099e1a08288aa3d7cdb4aba502b848', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.heelRaiseSeated.step2' },
    { image: require('@assets/exercise-guides/heel_raise_seated.webp'), sha256: 'f2dc8737dcdeeef4161bc6cfcc2ad1565b1e70e98e10b288ea576c5815920c51', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.heelRaiseSeated.step3' },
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
    { image: require('@assets/exercise-guides/knee_to_wall-start.webp'), sha256: '2eb6ab5d75d70cf9dc07991ceca323bf3dd7ce47fad10cb17368cc67e406e94b', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.kneeToWall.step1' },
    { image: require('@assets/exercise-guides/knee_to_wall-middle.webp'), sha256: '82cad0e27cbd848a655ebdc758c9746ea4e139af910b730776851c21d7d2f97f', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.kneeToWall.step2' },
    { image: require('@assets/exercise-guides/knee_to_wall.webp'), sha256: '0cb865ffa835747013ab6e80704cd8328996889a7f4ac8e3bc16e6708760f6d0', drawnSide: 'right', sideConfidence: 'high', role: 'end', cueKey: 'exercises.kneeToWall.step3' },
  ],
  pogo_hops: [
    { image: require('@assets/exercise-guides/pogo_hops-start.webp'), sha256: '364c051016ec42bc500dfd1b9960f21a8ee1fab507441b5d1131f161b732042f', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.pogoHops.step1' },
    { image: require('@assets/exercise-guides/pogo_hops-middle.webp'), sha256: '4a7f1e399078af4c1ad0d620ad98b8ca5a39677b6e463e99e0a539302ebe9f09', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.pogoHops.step2' },
    { image: require('@assets/exercise-guides/pogo_hops.webp'), sha256: '454d406ad208f8b135fe8e74073902ab79b632ecad0627f2e4cef17db5f24e22', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.pogoHops.step3' },
  ],
  retest_calf_raise: [
    { image: require('@assets/exercise-guides/retest_calf_raise-start.webp'), sha256: 'b36614ff5d67ebe6384dd89ad72a20454ddfb7b2f934bd8bf7fe22f0a809b67d', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.retestCalfRaise.step1' },
    { image: require('@assets/exercise-guides/retest_calf_raise-middle.webp'), sha256: '86eefa435ad8c10d98fc06c317b24f2567900da500bf13167f7c6030d931de26', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.retestCalfRaise.step2' },
    { image: require('@assets/exercise-guides/retest_calf_raise.webp'), sha256: '0394cfb80f7011263fc37e354c19194ef9be238f6fb1bf09eaacb3b66b21d9f0', drawnSide: 'left', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.retestCalfRaise.step3' },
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
    { image: require('@assets/exercise-guides/single_leg_hold-start.webp'), sha256: 'c7f5d15a5545b541cc0f9395176620970bcdcb43673e1c8be8f9069f25d6297e', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.singleLegHold.step1' },
    { image: require('@assets/exercise-guides/single_leg_hold-middle.webp'), sha256: 'a0086677e9b1409aae7fd56d7aee97d5277e2c1e6372b5569958e7999a4c66c2', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.singleLegHold.step2' },
    { image: require('@assets/exercise-guides/single_leg_hold.webp'), sha256: 'eba2b78a71664342e27e5da3b0d3ebfddba6e0eb9fb42881c34cc75a2158885d', drawnSide: 'left', sideConfidence: 'high', role: 'hold', cueKey: 'exercises.singleLegHold.step3' },
  ],
  sole_massage: [
    { image: require('@assets/exercise-guides/sole_massage-start.webp'), sha256: '266f82b3e19e39493569d71d81cc04c6bb872267d3b4db3e9a34e0649a0da565', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.soleMassage.step1' },
    { image: require('@assets/exercise-guides/sole_massage-middle.webp'), sha256: '50c8a1eccdea32cbeaaf28da8d85cc1b7db93236ef3ff2a5d8771987115de0d0', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.soleMassage.step2' },
    { image: require('@assets/exercise-guides/sole_massage.webp'), sha256: '496f452bc380e392734a748cab586fae997ce747311070edf5ce6c42bc73e973', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.soleMassage.step3' },
  ],
  step_down: [
    { image: require('@assets/exercise-guides/step_down-start.webp'), sha256: '29c485a10c984bb5b74ab1afeb0e228f821178f5e7fb2236214e92a7a5923ee3', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.stepDown.step1' },
    { image: require('@assets/exercise-guides/step_down-middle.webp'), sha256: '1201a72506d607ee1eebc6565110b8fdcefc1b7abd7413e23d3d45156c3cd2f1', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.stepDown.step2' },
    { image: require('@assets/exercise-guides/step_down.webp'), sha256: '7dad4b0178071d79e8a6b50e3c96caf905dc2f1f48d0a06e4786654780d2a52a', drawnSide: 'right', sideConfidence: 'high', role: 'end', cueKey: 'exercises.stepDown.step3' },
  ],
  tibialis_raise: [
    { image: require('@assets/exercise-guides/tibialis_raise-start.webp'), sha256: '788de59d1e2782dbdc08539cdb45490e69df971b655624349409435562c33fa4', drawnSide: 'both', sideConfidence: 'high', role: 'start', cueKey: 'exercises.tibialisRaise.step1' },
    { image: require('@assets/exercise-guides/tibialis_raise-middle.webp'), sha256: 'e717b0d39ca170783bc37d63c8d9857575bd3a70f60457f3c0106d5a971e7021', drawnSide: 'both', sideConfidence: 'high', role: 'move', cueKey: 'exercises.tibialisRaise.step2' },
    { image: require('@assets/exercise-guides/tibialis_raise.webp'), sha256: 'f7ab79113a0ff723d9653cef34b4c5817cca93c7ecaad073a12f7495ce046ba5', drawnSide: 'both', sideConfidence: 'high', role: 'end', cueKey: 'exercises.tibialisRaise.step3' },
  ],
  toe_spread: [
    { image: require('@assets/exercise-guides/toe_spread-start.webp'), sha256: '24ba706e41ed98ff8bb4d4ffc82e7229b225738b70635ecaae8386a3602bd2f2', drawnSide: 'right', sideConfidence: 'high', role: 'start', cueKey: 'exercises.toeSpread.step1' },
    { image: require('@assets/exercise-guides/toe_spread-middle.webp'), sha256: 'd07436c3b020e98681527583cd5ff0716b550e21f940bfd084969f0d2c1afc62', drawnSide: 'right', sideConfidence: 'high', role: 'move', cueKey: 'exercises.toeSpread.step2' },
    { image: require('@assets/exercise-guides/toe_spread.webp'), sha256: 'e575f40fda89fc3042b38d1c7292f218502476ca0f30167f5b9f0f2cd545f3bc', drawnSide: 'right', sideConfidence: 'high', role: 'end', cueKey: 'exercises.toeSpread.step3' },
  ],
  towel_scrunch: [
    { image: require('@assets/exercise-guides/towel_scrunch-start.webp'), sha256: 'f3778996702170515e2956faba2a81539b38deeacab0a13f3267fa55565a4f3b', drawnSide: 'left', sideConfidence: 'high', role: 'start', cueKey: 'exercises.towelScrunch.step1' },
    { image: require('@assets/exercise-guides/towel_scrunch-middle.webp'), sha256: 'c45047032df2af49e03e38e49aee0509b38a15c7f30e9cde147740a6859600b7', drawnSide: 'left', sideConfidence: 'high', role: 'move', cueKey: 'exercises.towelScrunch.step2' },
    { image: require('@assets/exercise-guides/towel_scrunch.webp'), sha256: '9d173108c58b5716e291a7eceb0c6d5110b46275fdcd937065d0fed55d5c10e3', drawnSide: 'left', sideConfidence: 'high', role: 'end', cueKey: 'exercises.towelScrunch.step3' },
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
  basketball: require('@assets/quick/basketball.webp'),
  at_work_standing: require('@assets/quick/at_work_standing.webp'),
  pre_gym: require('@assets/quick/pre_gym.webp'),
  pre_football: require('@assets/quick/pre_football.webp'),
  pre_tennis: require('@assets/quick/pre_tennis.webp'),
  strength: require('@assets/quick/strength.webp'),
  at_work: require('@assets/quick/at_work.webp'),
  first_steps: require('@assets/quick/first_steps.webp'),
  flare: require('@assets/quick/flare.webp'),
  morning: require('@assets/quick/morning.webp'),
  post_run: require('@assets/quick/post_run.webp'),
  pre_run: require('@assets/quick/pre_run.webp'),
  pre_run_wide: require('@assets/quick/pre_run_wide.webp'),
  post_run_wide: require('@assets/quick/post_run_wide.webp'),
};
