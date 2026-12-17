import {
  BicepsFlexed,
  Disc3,
  Dumbbell,
  Handshake,
  Info,
  Puzzle,
  Salad,
  Sprout,
  UtensilsCrossed,
  type LucideProps,
} from "lucide-react";

const icons = {
  dumbbell: Dumbbell,
  salad: Salad,
  handshake: Handshake,
  sprout: Sprout,
  biceps: BicepsFlexed,
  disc: Disc3,
  utensils: UtensilsCrossed,
  puzzle: Puzzle,
  info: Info,
};

export type IconName = keyof typeof icons;

/** Looks up a Lucide icon by the short names used in the content files. */
export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Cmp = icons[name];
  return <Cmp aria-hidden strokeWidth={1.5} {...props} />;
}
