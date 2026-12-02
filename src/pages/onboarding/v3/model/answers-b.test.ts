import { describe, expect, test } from 'bun:test';

import { bunionReply, dayReply, goalReply, proofCopy, roleReply, runnerReply, toeReply } from './answers-b';

describe('proofCopy', () => {
  test('nothing hurts: the other headline and line, whatever else is there', () => {
    expect(proofCopy({ pain: ['none'] })).toEqual({ title: 'v3.proof.titleNoPain', line: 'v3.proof.lineNoPain' });
    expect(proofCopy({ pain: ['none'], tried: ['insoles'] }).line).toBe('v3.proof.lineNoPain');
  });

  test('pain and one thing tried: the line for it', () => {
    expect(proofCopy({ pain: ['heel'], tried: ['rest'] })).toEqual({ title: 'v3.proof.title', line: 'v3.proof.lineRest' });
    expect(proofCopy({ pain: ['heel'], tried: ['physio'] }).line).toBe('v3.proof.linePhysio');
    expect(proofCopy({ pain: ['arch'], tried: ['shoes'] }).line).toBe('v3.proof.lineShoes');
    expect(proofCopy({ pain: ['arch'], tried: ['stretching'] }).line).toBe('v3.proof.lineStretching');
  });

  test('several ticked: the spec order, not the tapping order', () => {
    expect(proofCopy({ pain: ['heel'], tried: ['physio', 'rest', 'insoles'] }).line).toBe('v3.proof.lineInsoles');
    expect(proofCopy({ pain: ['heel'], tried: ['physio', 'stretching'] }).line).toBe('v3.proof.lineStretching');
  });

  test('nothing yet, or nothing asked: starting fresh', () => {
    expect(proofCopy({ pain: ['heel'], tried: ['none'] }).line).toBe('v3.proof.lineNothing');
    expect(proofCopy({ pain: ['heel'] }).line).toBe('v3.proof.lineNothing');
    expect(proofCopy({}).title).toBe('v3.proof.titleNoPain');
  });
});

describe('replies', () => {
  test('a goal: its own, and walking for one nobody knows', () => {
    expect(goalReply('mornings')).toBe('v3.goals.replyMornings');
    expect(goalReply('evenings')).toBe('v3.goals.replyEvenings');
    expect(goalReply('?')).toBe('v3.goals.replyWalk');
  });

  test('role, day, runner', () => {
    expect(roleReply('walking')).toBe('v3.role.replyWalking');
    expect(roleReply('feet')).toBe('v3.role.replyFeet');
    expect(roleReply('running')).toBe('v3.role.replyRunning');
    expect(roleReply('both')).toBe('v3.role.replyBoth');
    expect(dayReply('sit8')).toBe('v3.day.replySit8');
    expect(dayReply('sit4')).toBe('v3.day.replySit4');
    expect(dayReply('feet')).toBe('v3.day.replyFeet');
    expect(runnerReply('new')).toBe('v3.runner.replyNew');
    for (const other of ['casual', 'regular', 'racing', 'serious']) expect(runnerReply(other)).toBe('v3.runner.reply');
  });

  test('toe: yes is the good news, a little and no get its own exercise', () => {
    expect(toeReply('yes')).toBe('v3.toe.replyYes');
    expect(toeReply('little')).toBe('v3.toe.replyOther');
    expect(toeReply('no')).toBe('v3.toe.replyOther');
  });

  test('bunion: toe work for a slight one or yes, nothing for not sure', () => {
    expect(bunionReply('no')).toBe('v3.bunion.replyNo');
    expect(bunionReply('little')).toBe('v3.bunion.replyYes');
    expect(bunionReply('yes')).toBe('v3.bunion.replyYes');
    expect(bunionReply('unsure')).toBe('v3.bunion.replyUnsure');
  });
});
