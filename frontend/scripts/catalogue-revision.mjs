import {createHash} from 'node:crypto';

function stable(value) {
  if (Array.isArray(value))return value.map(stable);
  if (value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])]));
  return value;
}

export function catalogueRevision(rows) {
  const ordered=[...rows].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  return createHash('sha256').update(JSON.stringify(stable(ordered))).digest('hex');
}
