// Run with node --test town3d/tests/hockey.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Match, M, R, X, Y, GOAL, BANK, GATE, STEP } from '../src/apps/gamebox/games/hockey/match.js';

function fixture(opts = {}, two = true, lv = 2) {
  let seed = 4271;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  const events = [];
  const m = new Match({opts,two,players:[{}, {cpu:{lv}}]}, (name,p,s) => events.push([name,s]), random);
  m.phase = 'play';
  const p = m.pucks[0];
  return { m, p, events };
}

test('trial target, solo speed and the two players’ average', () => {
  const {m} = fixture({trial:true,pts:10,spd:10,spd2:1});
  assert.equal(m.target,3);
  assert.equal(m.speed,5.5);
  const solo=fixture({spd:3,spd2:9,pts:5},false).m;
  assert.equal(solo.speed,3);
  assert.equal(solo.target,5);
});

test('a fast sweep hits a stationary puck even on a long frame', () => {
  const {m,p,events}=fixture({table:'classic',spd:10,spd2:10});
  p.y=5.3;
  m.aim(0,0,1);
  m.advance(.114);
  assert.ok(events.some(([name])=>name==='hit'));
  assert.ok(p.vy < 0 && -p.vy <= m.max);
  assert.equal(m.mallets[0].charge,0);
});

test('only a lit bank accelerates the shot and the goal posts reject a graze', () => {
  for(const table of ['classic','neon','warp']) {
    const {m,p,events}=fixture({table});
    Object.assign(p,{x:X-R+.02,y:BANK,vx:10,vy:-3});
    m.walls(p);
    assert.equal(events[0][0],table==='classic'?'wall':'bank');
    assert.ok(p.vx<0 && p.vy<0);
    if (table!=='classic') assert.ok(Math.hypot(p.vx,p.vy)>12);
    Object.assign(p,{x:GOAL-.02,y:-Y+.31,vx:0,vy:-17});
    m.walls(p);
    assert.ok(p.vy>0);
    assert.deepEqual(m.score,[0,0]);
    Object.assign(p,{x:0,y:-Y-.01});
    m.walls(p);
    assert.deepEqual(m.score,[1,0]);
  }
});

test('bumper reflects, portal transfers once, classic has neither', () => {
  const a=fixture();
  Object.assign(a.p,{x:a.m.gates[0].x+R+GATE-.05,y:0,vx:-17});
  a.m.gatesAt(a.p);
  assert.ok(a.p.vx>0);
  assert.equal(a.events[0][0],'bumper');
  const b=fixture({table:'warp'});
  Object.assign(b.p,{x:b.m.gates[1].x,y:.3,vx:4,vy:-9,trail:[{}]});
  b.m.gatesAt(b.p); b.m.gatesAt(b.p);
  assert.ok(b.p.x<0 && b.p.vy<0);
  assert.equal(b.p.trail.length,0);
  assert.deepEqual(b.events.map(e=>e[0]),['enter','exit']);
  assert.equal(fixture({table:'classic'}).m.gates.length,0);
});

test('arm on the second return, smash on the third and release just two extras', () => {
  const {m,p,events}=fixture();
  for(let i=0; i<6; i++) {
    const a=m.mallets[i%2], d=i%2?-1:1;
    Object.assign(p,{x:0,y:a.y-d*(R+M-.02),vx:0,vy:13*d});
    m.strike(p,a);
    if(i===2) assert.equal(m.mallets[0].charge,2);
    if(i===4) assert.equal(m.mallets[0].charge,0);
  }
  assert.equal(m.shots,2);
  assert.ok(m.rushIn>0);
  p.x=0; p.y=0; p.vx=3; p.vy=1;
  for(let i=0;i<11;i++)m.advance(.1);
  assert.equal(m.pucks.length,3);
  assert.equal(events.filter(e=>e[0]==='split').length,2);
});

test('first goal in a rush awards one point, ends exactly once and freezes the result', () => {
  const {m,events}=fixture({trial:true});
  m.score[0]=2; m.serve(0); m.wait=0;
  m.step(STEP);
  assert.equal(m.pucks.length,3);
  for(const [i,p] of m.pucks.entries()) Object.assign(p,{x:0,y:(i?1:-1)*(Y+.02),vx:0,vy:0});
  for(let i=0;i<25;i++)m.advance(.1);
  assert.deepEqual(m.score,[3,0]);
  assert.equal(m.phase,'done');
  assert.deepEqual(events.filter(e=>e[0]==='end'),[['end',0]]);
});

test('pinned pucks and horizontal loops break free', () => {
  const {m,p}=fixture({table:'classic'});
  p.x=X-R; p.y=5;
  m.mallets[0].x=X-M; m.mallets[0].y=5;
  for(let i=0;i<85;i++)m.free(p,STEP);
  assert.ok(p.x<3 && p.vy<0);
  Object.assign(p,{vx:12,vy:0,y:0,lastY:0});
  for(let i=0;i<300;i++)m.free(p,STEP);
  assert.notEqual(p.vy,0);
});

test('variable frame times, opposing fingers and moving bumpers stay on the table', () => {
  for (const table of ['neon','warp','classic']) for (const spd of [1,4,10]) {
    const {m}=fixture({table,spd,spd2:spd,pts:10});
    for(let i=0;i<1200 && m.phase!=='done';i++){
      if(i%4===0)for(const side of [0,1])m.aim(side,14*m.rnd()-7,28*m.rnd()-14);
      m.advance([.008,.016,.035,.067][i%4]);
      for(const a of m.mallets) {
        const y=a.y*(a.side?-1:1);
        assert.ok(y>=M-1e-6 && y<=Y-M+1e-6 && Math.abs(a.x)<=X-M+1e-6);
        if(m.phase==='play' && table==='neon')for(const b of m.gates)
          assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=M+GATE-1e-6);
      }
      if(m.phase==='play') for (const p of m.pucks) {
        assert.ok(Math.abs(p.x)<=X && Math.abs(p.y)<=Y);
        assert.ok(Math.hypot(p.vx,p.vy)<=m.power+1e-6);
      }
    }
  }
});
