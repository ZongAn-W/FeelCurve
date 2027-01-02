// @ts-nocheck
export type EffectState={
  params:Record<string,number|boolean>;
  locale:"zh"|"en"; stageTheme:"light"|"dark";
  compact?:boolean;hold?:boolean;visible:boolean;reducedMotion:boolean;
  width:number;height:number;pixelRatio:number;replay:number;
  preview?:{visible:boolean;play:number;replay:number};
};
export type Mount=(root:HTMLElement,state:EffectState,context:{signal:AbortSignal})=>
  void|(()=>void)|{update?(state:EffectState):void;dispose?():void};