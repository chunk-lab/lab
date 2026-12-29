// 題名の「ラン」(dash.js)だけで使う技。アルバムの364には数えない
const E = (b, m, en, ja) => ({ b, m, en, ja });
export const EX6 = {
  r_break_through: E('BREAK|THROUGH', '突き破る', 'I [broke through] the wall!', '壁を 突き破った！'),
  r_break_down: E('BREAK|DOWN', '打ち倒す・壊す', 'I [broke down] the door!', 'とびらを 打ち倒した！'),
  r_break_apart: E('BREAK|APART', 'ばらばらに割る', 'I [broke] the rock [apart]!', '岩を 割った！'),
  r_jump_on: E('JUMP|ON', '飛び乗る', 'I [jumped on] the truck!', 'さっと 飛び乗った！'),
  r_jump_off: E('JUMP|OFF', '飛び降りる', 'I [jumped off] the truck!', 'さっと 飛び降りた！'),
  r_jump_over: E('JUMP|OVER', '跳びこえる', 'I [jumped over] the fence!', 'さくを 跳びこえた！'),
  r_go_under: E('GO|UNDER', '下をくぐる', 'I [went under] the beam!', '横木の 下を くぐった！'),
};
export const TALK6 = { v_break: ['ann', 'Break!'], v_jump: ['ann', 'Jump!'], v_mix: ['ann', 'Everything!'], v_fever: ['ann', 'Fever time!'], v_perfect: ['ann', 'Perfect!'] };
