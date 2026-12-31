/* 서식 바 단추 (write-live.js 가 씀) */
export const B = (a, k, lbl, cls, extra) => `<button type="button" data-${a}="${k}"${cls ? ` class="${cls}"` : ''}${extra || ''}>${lbl}</button>`;
const V = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const fmtBtns = () => [['b', '<b>B</b>', '굵게'], ['i', '<em>I</em>', '기울임'], ['u', '<u>U</u>', '밑줄'], ['s', '<s>S</s>', '취소선']].map(x => B('act', 'f' + x[0], x[1], '', ` aria-label="${x[2]}"`)).join('');
export const IC_HL = V('<path d="M14.5 4.5l5 5-7.5 7.5H7v-5z"/><path class="hu" d="M5 20.5h14"/>');
export const IC_ERASE = V('<path d="M9 19h10M5.5 14.500l8-8a1.500 1.500 0 0 1 2 0l3 3a1.500 1.500 0 0 1 0 2L12 18.500H9.500z"/><path d="M10 10l5 5"/>');
export const G = (x, cls) => `<span class="cv-g${cls ? ' ' + cls : ''}">${x}</span>`;
export const eraseBtn = a => B(a || 'act', a === 's' ? 'clear' : 'erase', IC_ERASE, '', ' aria-label="지우개"');
