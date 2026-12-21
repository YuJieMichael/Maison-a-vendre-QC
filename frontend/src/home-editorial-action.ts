import {createElement as h, type ReactNode} from 'react';

export function Action({href, children, solid = false}: {href:string; children:ReactNode; solid?:boolean}) {
  return h('a', {href, className:solid?'home-editorial-action is-solid':'home-editorial-action'},
    children);
}

