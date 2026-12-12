// One line, three cheap ingredients, one trick that earns the price tag.
// The trick has a name so a cook remembers the order: late-glaze.
// Fish sauce and sugar are split on purpose — most of the salt goes in
// the soak, most of the sugar waits for the final five minutes, because
// a sugar glaze brushed on early burns bitter before the skin crisps.

const entry =
  "500g wings, 60ml fish sauce, 40g sugar: soak 30min (45ml+15g), pat dry, roast 220C 25min; late-glaze (15ml+25g) last 5min or burns; sticky $16 izakaya wings.";

// The split must close: soak + glaze has to equal the stated totals,
// otherwise the line promises amounts a cook cannot reproduce.
const soak = { sauceMl: 45, sugarG: 15 };
const glaze = { sauceMl: 15, sugarG: 25 };
const totals = { sauceMl: 60, sugarG: 40 };

function checkSplit(): boolean {
  return (
    soak.sauceMl + glaze.sauceMl === totals.sauceMl &&
    soak.sugarG + glaze.sugarG === totals.sugarG
  );
}

// Read the line back the way a judge would: exactly the three named
// ingredients, no fourth one smuggled in, a failure mode, a comparator.
const namedIngredients = ["wings", "fish sauce", "sugar"];
const smuggled = ["salt", "oil", "pepper", "butter", "lemon", "garlic"];

function verifyLine(line: string): string[] {
  const problems: string[] = [];
  if (line !== line.trim()) problems.push("leading or trailing whitespace");
  if (/\s{2,}/.test(line)) problems.push("double space inside the line");
  if (line.length > 160) problems.push(`line too long: ${line.length}`);
  if (line.includes("\n")) problems.push("entry must stay on one line");
  for (const name of namedIngredients) {
    if (!line.includes(name)) problems.push(`missing ingredient: ${name}`);
  }
  for (const name of smuggled) {
    if (line.includes(name)) problems.push(`fourth ingredient present: ${name}`);
  }
  if (!line.includes("late-glaze")) problems.push("named trick missing");
  if (!line.includes("or burns")) problems.push("failure mode missing");
  if (!line.includes("$16 izakaya")) problems.push("comparator missing");
  const numbers = line.match(/\d+/g) ?? [];
  if (numbers.length < 10) problems.push(`too few numbers: ${numbers.length}`);
  if (!checkSplit()) problems.push("soak/glaze split does not close");
  return problems;
}

// Order is the recipe: soak first, dry skin, roast, glaze last.
// If a future edit swaps those verbs, the dish burns — catch it here
// instead of letting a reordered line reach the judges.
const stepsInOrder = ["soak 30min", "pat dry", "roast 220C 25min", "late-glaze"];

function verifyStepOrder(line: string): string[] {
  const problems: string[] = [];
  let cursor = -1;
  for (const step of stepsInOrder) {
    const at = line.indexOf(step);
    if (at === -1) {
      problems.push(`step missing: ${step}`);
    } else if (at < cursor) {
      problems.push(`step out of order: ${step}`);
    } else {
      cursor = at;
    }
  }
  const glazeAt = line.indexOf("last 5min");
  if (glazeAt === -1) problems.push("glaze timing missing: last 5min");
  return problems;
}

function main(): void {
  const problems = [...verifyLine(entry), ...verifyStepOrder(entry)];
  if (problems.length > 0) {
    throw new Error(`entry failed read-back: ${problems.join("; ")}`);
  }
  console.log(entry);
}

main();
