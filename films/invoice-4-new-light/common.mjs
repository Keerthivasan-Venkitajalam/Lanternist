// What is on the desk in a scene. Everything else is put away.
export const desk = (w, { slip = null, tape = 0, numbers = false, screen = null, envelopes = false, ticks = false, stamper = false, machine = true, papers = true } = {}) => {
  w.invoice.visible = papers;
  w.typed.forEach((s) => { s.visible = false; });
  w.paid.visible = false;
  w.right.visible = false;
  if (slip) slip.visible = true;
  w.tick.visible = false;
  w.finding.visible = false;
  w.passes.visible = false;
  w.pen.visible = papers;
  w.clock.visible = papers;
  w.cup.visible = !machine && papers;
  w.stamper.visible = stamper;
  w.machine.visible = w.mouth.visible = w.blank.visible = machine;
  w.rows.forEach((r, i) => { r.visible = machine && i < tape; });
  w.torn.visible = machine && tape >= w.rows.length;
  w.envelopes.forEach((e) => { e.visible = envelopes; });
  w.ticks.visible = ticks;
  w.numbers.visible = numbers;
  w.scrCheck.visible = screen === 'check';
  w.scrWrite.visible = screen === 'write';
  w.lamp.visible = !screen;
};

// the keys of the machine go down while it prints
export const work = (w, kit, t, hits) => {
  const d = hits.reduce((a, h) => a + kit.pulse(t, h - 0.05, h + 0.2), 0);
  w.bar.position.y = 0.215 - 0.016 * d;
  w.crank.rotation.x = hits.reduce((a, h) => a + kit.ease(t, h, h + 0.3), 0) * Math.PI * 2;
};
