import BedIcon from '@hugeicons/core-free-icons/BedIcon';
import BodyPartLegIcon from '@hugeicons/core-free-icons/BodyPartLegIcon';
import Briefcase01Icon from '@hugeicons/core-free-icons/Briefcase01Icon';
import BodyPartMuscleIcon from '@hugeicons/core-free-icons/BodyPartMuscleIcon';
import Dumbbell01Icon from '@hugeicons/core-free-icons/Dumbbell01Icon';
import FireIcon from '@hugeicons/core-free-icons/FireIcon';
import FootballIcon from '@hugeicons/core-free-icons/FootballIcon';
import RunningShoesIcon from '@hugeicons/core-free-icons/RunningShoesIcon';
import TennisRacketIcon from '@hugeicons/core-free-icons/TennisRacketIcon';
import WalkingIcon from '@hugeicons/core-free-icons/WalkingIcon';

import { ROUTINE_STILLS } from '@/shared/config';

import type { ReliefHow } from '../model/pick';

export const situationIcon = {
  first_steps: BedIcon,
  flare: FireIcon,
  at_work: Briefcase01Icon,
  pre_run: RunningShoesIcon,
  pre_gym: Dumbbell01Icon,
  pre_football: FootballIcon,
  pre_tennis: TennisRacketIcon,
  strength: BodyPartMuscleIcon,
  post_run: WalkingIcon,
  aching: BodyPartLegIcon,
};

export function situationCover(how: ReliefHow) {
  return ROUTINE_STILLS[how === 'aching' ? 'first_steps' : how === 'first_steps' ? 'morning' : how];
}
