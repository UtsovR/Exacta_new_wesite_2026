import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));

async function read(relativePath) {
  return readFile(path.join(workspaceRoot, relativePath), "utf8");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const componentCss = await read("styles/components.css");
const baseCss = await read("styles/base.css");
const tabs = await read("components/ui/Tabs.tsx");
const dialog = await read("components/ui/Dialog.tsx");
const iconButton = await read("components/ui/IconButton.tsx");
const icons = await read("components/ui/icons.ts");
const checkbox = await read("components/forms/Checkbox.tsx");
const fixture = await read("tests/component-fixtures.tsx");

const checks = {
  primaryButton: componentCss.includes(".ui-button--primary"),
  secondaryButton: componentCss.includes(".ui-button--secondary"),
  darkButton: componentCss.includes(".ui-button--dark"),
  touchTargets:
    componentCss.includes("min-height: 2.75rem") &&
    componentCss.includes("inline-size: 2.75rem"),
  focusStates:
    baseCss.includes(":focus-visible") &&
    componentCss.includes("input:focus-visible"),
  tabsKeyboard:
    tabs.includes("ArrowRight") &&
    tabs.includes("ArrowLeft") &&
    tabs.includes('role="tablist"') &&
    tabs.includes("aria-selected"),
  dialogSemantic: dialog.includes("<dialog") && dialog.includes("aria-labelledby"),
  iconButtonsLabelled:
    iconButton.includes("aria-label={label}") &&
    iconButton.includes("IconButtonProps"),
  checkboxSemantic:
    checkbox.includes('type="checkbox"') &&
    componentCss.includes(".ui-checkbox input:focus-visible"),
  lucideStrategy:
    icons.includes('from "lucide-react"') &&
    fixture.includes("components/ui/icons"),
  formsTyped:
    fixture.includes("<Input") &&
    fixture.includes("<Textarea") &&
    fixture.includes("<Select") &&
    fixture.includes("<Checkbox"),
  publicSectionHeading: fixture.includes("<SectionHeading"),
  statusAndRating: fixture.includes("<StatusBadge") && fixture.includes("<StarRating")
};

for (const [name, passed] of Object.entries(checks)) {
  assert(passed, `Phase 6 component check failed: ${name}`);
}

console.log(JSON.stringify(checks, null, 2));
