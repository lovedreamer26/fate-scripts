export type ExecutionInput={id:string;label:string;type:'text'|'number'|'uuid'|'boolean'|'select';required:boolean;default?:string|number|boolean;documentType?:'Scene'|'Actor'|'Token';min?:number;max?:number;options?:{value:string;label:string}[]};
export type ExecutionValues=Record<string,string|number|boolean>;
export type ExecutionRequest={inputs:ExecutionInput[];values:ExecutionValues;modes:Record<string,string>;requiresCanvas?:boolean};
export function validateExecution(inputs:ExecutionInput[],values?:ExecutionValues,modes?:Record<string,string>):{values:ExecutionValues;errors:Record<string,string>};
export function resolveExecution(environment:unknown,execution:ExecutionRequest):Promise<{scope:unknown;summary:{valid:boolean;fields:unknown[];errors:Record<string,string>;warnings:string[];worldId:string}}>;
