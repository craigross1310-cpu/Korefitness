import { classes } from "@/data/classes";
import { HoverIndex } from "./hover-index";

/** All class types at a glance, each linking to its section on the Classes page. */
export function ClassIndex() {
  return (
    <HoverIndex
      items={classes.map((c) => ({ href: `/classes#${c.slug}`, title: c.name, summary: c.summary, kicker: c.kicker, image: c.image }))}
    />
  );
}
