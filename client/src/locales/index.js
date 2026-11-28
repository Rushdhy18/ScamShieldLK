import { copy as en, languages } from "./en.js";
import { copy as si } from "./si.js";
import { copy as ta } from "./ta.js";

const dictionaries = { en, si, ta };
export { languages };
export function validLanguage(value) { return Object.hasOwn(dictionaries, value) ? value : "en"; }
export function getCopy(language) { return dictionaries[validLanguage(language)]; }
export function translate(language, path) {
  const read = (dictionary) => path.split(".").reduce((value, key) =>
    value && Object.hasOwn(value, key) ? value[key] : undefined, dictionary);
  return read(getCopy(language)) ?? read(en) ?? path;
}
