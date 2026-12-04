import { QueryFailedError } from 'typeorm';
export function pgCode(error:unknown):string|undefined {
 return error instanceof QueryFailedError?(error.driverError as {code?:string}).code:undefined;
}
export function validId(id:string):boolean { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id); }
