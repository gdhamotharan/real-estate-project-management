// Sections that may have nothing to say. Unless told otherwise, one goes into the document only when
// something in it has been filled. The choice is kept as "yes", "no" or "" under the group's `show` key.
import { groups } from "../agreement/fields.js";

export const filled = v => String(v ?? "").trim() !== "";
// Lists to pick from, and details copied from the property record, do not show that a section applies.
const entered = (group, values) => group.fields.some(([key, , type]) => type !== "select" && !group.prefilled?.includes(key) && filled(values[key]));

export function choose(values) {
  const on = {};
  for (const group of groups) {
    if (!group.show) continue;
    const choice = values[group.show];
    on[group.toggle] = choice === "yes" || (choice !== "no" && (!!group.always || values[group.toggle] === true || entered(group, values)));
  }
  return on;
}

// The values a template is filled with.
export function withSections(values) {
  const on = choose(values);
  return { ...values, ...on, hasNoBoundaries: !on.hasBoundaries };
}
