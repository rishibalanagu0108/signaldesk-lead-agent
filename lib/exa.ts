import Exa from 'exa-js';
export function getExa() {
  return new Exa(process.env.EXA_API_KEY);
}
