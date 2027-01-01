import { paramDisplay, type EffectSpec, type Localized, type PromptArgs } from "../types";
import {
  assembleCompact,
  assembleFull,
  assembleRetrofit,
  filesLine,
  numbered,
  outputLines,
} from "./prompt";
import { assembleUniversal } from "./universal-prompt";

type Instructions = {
  geometry: Localized;
  behavior: Localized[];
  avoid: Localized;
};

export function componentPrompt(effect: EffectSpec, instructions: Instructions) {
  const build = ({ lang, params, variant, stack, existingSource = "" }: PromptArgs): string => {
    const en = lang === "en";
    const formula = `- ${instructions.geometry[lang]}`;
    const behavior = instructions.behavior.map((item) => `- ${item[lang]}`);
    const forbidden = [`- ${instructions.avoid[lang]}`];
    if (stack === "auto") {
      return assembleUniversal({
        effect,
        params,
        lang,
        variant,
        spec: [formula],
        behavior,
        forbidden,
        existingSource,
      });
    }

    const target = effect.stacks[stack];
    const context = target.context[lang];
    const task = en
      ? `Implement ${effect.name.en}. ${effect.tagline.en}.`
      : `实现${effect.name.zh}。${effect.tagline.zh}。`;
    const depsLine = `- ${target.depsNote[lang]}`;
    const contract = [filesLine(target.files, lang), depsLine];
    const spec = effect.params.map((param) => {
      const value = paramDisplay(param, params) + (param.kind === "number" ? param.unit : "");
      return `- ${param.label[lang]} (${param.key}) = ${value}`;
    });
    spec.push(formula);
    const acceptance = effect.checklist[lang];
    const output = outputLines(
      variant === "retrofit" ? [] : target.files,
      variant,
      acceptance.length,
      lang,
    );

    if (variant === "compact") {
      return assembleCompact({
        lang,
        intro: en ? `${context}. ${task}` : `${context}。${task}`,
        contract,
        spec,
        rules: [...behavior, ...forbidden, ...numbered(acceptance)],
        output,
      });
    }
    const sections = { lang, context, task, spec, behavior, forbidden, acceptance, output };
    if (variant === "retrofit") {
      return assembleRetrofit({
        ...sections,
        depsLine,
        existingSource,
        codeFence: stack === "vanilla" ? "js" : stack === "vue" ? "vue" : "tsx",
      });
    }
    return assembleFull({
      ...sections,
      contract,
      implementation: target.notes[lang].map((note) => `- ${note}`),
    });
  };
  return Object.assign(build, { instructions });
}
