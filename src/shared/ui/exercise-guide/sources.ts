import type { Guide } from './timing';

export const guides: Readonly<Record<string, Guide>> = {
  fascia_stretch: {
    video: require('@assets/exercise-guides/fascia_stretch.mp4'),
    first: require('@assets/exercise-guides/fascia_stretch-start.webp'),
    poster: require('@assets/exercise-guides/fascia_stretch.webp'),
    edge: 'left',
    timing: {"fps":30,"background":"#F8F3ED","frames":293,"opening":[0,106],"loop":[107,292],"top":[165,224],"after":"back","stay":true,"steps":[0,66,107]},
  },
};
