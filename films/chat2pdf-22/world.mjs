// The place of the whole film: one blue cloth desk at night, the chat window, and the paper that comes out of it.
export default async (kit) => {
  const { group, box, rod, ball, ring, surface, place, sheet, cutout } = kit;
  const steel = surface('steel', '#c3ccd3', { rough: 0.3 }), cloth = surface('felt', '#1f4a6e', { rough: 0.95, bump: 0.1 });
  const paper = surface('paper', '#f6f7f4'), marker = surface('lacquer', kit.colours.marker), done = surface('lacquer', kit.colours.done);
  // Paper and tablets lie on the desk.
  const lay = (thing, y = 0.008) => group(place(thing, [0, y, 0], [-90, 0, 0]));
  const wrap = (c, text, x, y, max, lh) => {
    for (const line of text.split('\n')) {
      let cur = '';
      for (const word of line.split(' ')) {
        const next = cur ? `${cur} ${word}` : word;
        if (c.measureText(next).width > max && cur) { c.fillText(cur, x, y); y += lh; cur = word; } else cur = next;
      }
      c.fillText(cur, x, y); y += lh;
    }
    return y;
  };

  // The six messages of the real chat (tests/fixtures/chatgpt-conversation.json), first lines.
  const MESSAGES = [
    ['You', 'Explain the softmax function and check my code', 'def softmax(z):\n  return np.exp(z) /\n    np.exp(z).sum()'],
    ['ChatGPT', 'What softmax does.\nIs your version stable? No.', 'np.exp(1000)\noverflows to inf'],
    ['You', 'Here is my loss curve and the paper I\'m following.', ''],
    ['ChatGPT', 'Here is the curve. It is the logistic function.', 'plt.plot(x, ...)'],
    ['You', 'Who introduced the softmax name?\nKeep it short.', ''],
    ['ChatGPT', 'John S. Bridle coined the term softmax in 1989–1990.', ''],
  ];
  const segment = ([who, words, code], i) => sheet(0.62, 0.86, (c, W, H) => {
    c.fillStyle = who === 'You' ? '#2f6fd8' : '#1a9b72';
    c.font = `700 ${W * 0.11}px ${kit.fonts.head}`; c.fillText(who, W * 0.08, H * 0.12);
    c.fillStyle = '#1d262d'; c.font = `500 ${W * 0.078}px ${kit.fonts.body}`;
    let y = wrap(c, words, W * 0.08, H * 0.22, W * 0.84, W * 0.1);
    if (code) {
      const lines = code.split('\n');
      y += H * 0.02;
      c.fillStyle = '#dfe7ee'; c.fillRect(W * 0.05, y, W * 0.9, lines.length * W * 0.095 + W * 0.07);
      c.fillStyle = '#1d262d'; c.font = `500 ${W * 0.062}px ${kit.fonts.code}`;
      lines.forEach((l, n) => c.fillText(l, W * 0.09, y + W * 0.095 * (n + 1)));
    }
    c.fillStyle = '#9fb0bd'; c.font = `500 ${W * 0.055}px ${kit.fonts.code}`; c.fillText(`${i + 1} of 6`, W * 0.08, H * 0.96);
  }, { colour: '#f6f7f4', thick: 0.004 });
  const strip = MESSAGES.map((m, i) => lay(segment(m, i)));
  const cuts = Array.from({ length: 5 }, () => box(0.016, 0.006, 0.9, marker, 0.002));

  // The chat window: it shows the end of the chat and nothing else.
  const view = sheet(1.5, 1.0, (c, W, H) => {
    c.fillStyle = '#dfe7ee'; c.fillRect(0, 0, W, H * 0.13);
    ['#ffb020', '#9fb0bd', '#9fb0bd'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(W * (0.05 + i * 0.035), H * 0.065, H * 0.022, 0, 7); c.fill(); });
    c.fillStyle = '#1d262d'; c.font = `500 ${H * 0.06}px ${kit.fonts.code}`; c.fillText('chatgpt.com', W * 0.2, H * 0.087);
    c.fillStyle = '#2f6fd8'; c.font = `700 ${H * 0.08}px ${kit.fonts.head}`; c.fillText('You', W * 0.06, H * 0.27);
    c.fillStyle = '#1d262d'; c.font = `500 ${H * 0.065}px ${kit.fonts.body}`; wrap(c, 'Who introduced the softmax name?\nKeep it short.', W * 0.06, H * 0.37, W * 0.88, H * 0.085);
    c.fillStyle = '#1a9b72'; c.font = `700 ${H * 0.08}px ${kit.fonts.head}`; c.fillText('ChatGPT', W * 0.06, H * 0.64);
    c.fillStyle = '#1d262d'; c.font = `500 ${H * 0.065}px ${kit.fonts.body}`; wrap(c, 'John S. Bridle coined the term softmax in 1989–1990.', W * 0.06, H * 0.74, W * 0.88, H * 0.085);
    c.fillStyle = '#9fb0bd'; c.fillRect(W * 0.975, H * 0.78, W * 0.012, H * 0.2);
  }, { kind: 'card', colour: '#ffffff', thick: 0.012 });
  const wound = group(place(rod(0.17, 0.86, paper), [1.02, 0.17, 0.02], [90, 0, 0]), place(rod(0.045, 0.98, steel), [1.02, 0.17, 0.02], [90, 0, 0]),
    place(ball(0.06, marker), [1.02, 0.17, 0.53]), place(ring(0.11, 0.008, marker), [1.02, 0.17, 0.46]));
  const hero = group(
    place(view, [0, 0.62, 0]),
    place(box(1.62, 0.05, 0.07, steel, 0.015), [0, 1.145, 0]), place(box(1.62, 0.05, 0.07, steel, 0.015), [0, 0.095, 0]),
    place(box(0.05, 1.1, 0.07, steel, 0.015), [-0.785, 0.62, 0]), place(box(0.05, 1.1, 0.07, steel, 0.015), [0.785, 0.62, 0]),
    place(box(0.1, 0.09, 0.34, steel, 0.02), [-0.55, 0.045, 0]), place(box(0.1, 0.09, 0.34, steel, 0.02), [0.55, 0.045, 0]),
    // the rest of the chat, still wound up behind the window
    wound,
  );
  place(hero, [-1.7, 0, -0.55], [0, 8, 0]);

  // What printing gets: the last part only, torn off at the top.
  const edge = [[-0.42, -0.55], [0.42, -0.55], [0.42, 0.5], [0.3, 0.57], [0.18, 0.47], [0.05, 0.56], [-0.08, 0.46], [-0.2, 0.55], [-0.31, 0.45], [-0.42, 0.53]];
  const words = sheet(0.78, 0.9, (c, W, H) => {
    c.fillStyle = '#5b6b77'; c.font = `500 ${W * 0.062}px ${kit.fonts.body}`; c.fillText('…two-class case of softmax.', W * 0.06, H * 0.08);
    c.fillStyle = '#2f6fd8'; c.font = `700 ${W * 0.085}px ${kit.fonts.head}`; c.fillText('You', W * 0.06, H * 0.25);
    c.fillStyle = '#1d262d'; c.font = `500 ${W * 0.068}px ${kit.fonts.body}`; wrap(c, 'Who introduced the softmax name?\nKeep it short.', W * 0.06, H * 0.35, W * 0.88, W * 0.09);
    c.fillStyle = '#1a9b72'; c.font = `700 ${W * 0.085}px ${kit.fonts.head}`; c.fillText('ChatGPT', W * 0.06, H * 0.64);
    c.fillStyle = '#1d262d'; c.font = `500 ${W * 0.068}px ${kit.fonts.body}`; wrap(c, 'John S. Bridle coined the term softmax in 1989–1990.', W * 0.06, H * 0.74, W * 0.88, W * 0.09);
  }, { colour: '#f6f7f4', thick: 0.002 });
  const torn = group(place(cutout(edge, 0.008, paper), [0, 0.006, 0], [-90, 0, 0]), place(words, [0, 0.014, 0.06], [-90, 0, 0]));

  // The finished file: the upper parts of the real first two pages of the exported PDF, side by side.
  const top = async (file) => await kit.photo(file, 0.9, { crop: [0, 0, 900, 840] });
  const out = group();
  const p1 = place(await top('pdf-1.jpg'), [-0.47, 0.034, 0], [-90, 0, 1.5]);
  const p2 = place(await top('pdf-2.jpg'), [0.47, 0.034, 0.02], [-90, 0, -2]);
  const under = [-0.47, 0.47].flatMap((x, side) => [0, 1].map((i) => place(box(0.9, 0.01, 0.84, paper, 0.003), [x + 0.02 * (i - 0.5), 0.006 + i * 0.011, side * 0.02], [0, (i ? -2 : 2.5), 0])));
  out.add(...under, p2, p1);

  // The tablets with the real program.
  const reader = lay(await kit.tablet(['pdf-1.jpg'], 1.25), 0.045);
  const popup = lay(await kit.tablet(['popup.png'], 0.85), 0.045);

  // A pasted password, before and after (real output of src/model/redact.ts).
  const slip = (text, hidden) => sheet(1.5, 0.34, (c, W, H) => {
    c.fillStyle = '#5b6b77'; c.font = `500 ${H * 0.17}px ${kit.fonts.body}`; c.fillText(hidden ? 'in the file' : 'pasted in a chat', W * 0.05, H * 0.3);
    c.font = `600 ${H * 0.2}px ${kit.fonts.code}`; c.fillStyle = '#1d262d'; c.fillText('password = "', W * 0.05, H * 0.72);
    let x = W * 0.05 + c.measureText('password = "').width; const w = c.measureText(text).width;
    if (hidden) { c.fillStyle = '#ffb020'; c.fillRect(x - 4, H * 0.51, w + 8, H * 0.29); c.fillStyle = '#1d262d'; }
    c.fillText(text, x, H * 0.72); c.fillText('"', x + w + 4, H * 0.72);
  }, { colour: '#f6f7f4', thick: 0.008 });
  const open = lay(slip('hunter2pass', false), 0.01), closed = lay(slip('[hidden secret]', true), 0.012);

  // Everything one chat becomes, all the same size, each with its own edge colour.
  const named = async (name, colour, thing) => {
    const tab = sheet(0.8, 0.17, (c, W, H) => { c.fillStyle = colour; c.fillRect(0, 0, W, H); c.fillStyle = '#0f1a23'; c.font = `700 ${H * 0.66}px ${kit.fonts.head}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, W / 2, H * 0.55); }, { kind: 'card', colour, thick: 0.01 });
    return group(place(thing, [0, 0.012, 0], [-90, 0, 0]), place(tab, [0, 0.022, -0.67], [-90, 0, 0]));
  };
  const md = sheet(0.8, 1.13, (c, W, H) => {
    c.fillStyle = '#1d262d'; c.font = `500 ${W * 0.058}px ${kit.fonts.code}`;
    ['---', 'title: "Softmax, charts', ' and a quick ..."', 'source: ChatGPT', '---', '', '# Softmax, charts', '', '## You', 'Explain the softmax', 'function and check', 'my code', '', '```python', 'def softmax(z):'].forEach((l, i) => c.fillText(l, W * 0.08, H * (0.09 + i * 0.058)));
  }, { colour: '#f6f7f4', thick: 0.004 });
  const kinds = [
    await named('PDF', '#ffb020', await kit.photo('pdf-1.jpg', 0.8, { crop: [60, 70, 660, 940] })),
    await named('Word', '#7db8ff', await kit.photo('word.jpg', 0.8, { crop: [60, 80, 660, 940] })),
    await named('Web page', '#3fb68b', await kit.photo('web-small.png', 0.8, { crop: [280, 16, 664, 940] })),
    await named('Markdown', '#c9a7ff', md),
    await named('Easy reading', '#ff8f7a', await kit.photo('dyslexia.jpg', 0.8, { crop: [100, 90, 660, 940] })),
  ];
  const SITES = [['ChatGPT', '#1a9b72'], ['Claude', '#d97757'], ['Gemini', '#5b8def'], ['Perplexity', '#2a9fa8'], ['Grok', '#8b959d'], ['DeepSeek', '#6a7bf0']];
  const tags = SITES.map(([name, colour]) => lay(sheet(0.6, 0.2, (c, W, H) => { c.fillStyle = colour; c.fillRect(0, 0, W * 0.07, H); c.fillStyle = '#1d262d'; c.font = `700 ${H * 0.48}px ${kit.fonts.head}`; c.textBaseline = 'middle'; c.fillText(name, W * 0.13, H * 0.53); }, { kind: 'card', colour: '#f6f7f4', thick: 0.012 }), 0.012));

  // Check marks, one for each test run that is shown.
  const checks = Array.from({ length: 4 }, () => {
    const mark = sheet(0.26, 0.26, (c, W, H) => { c.fillStyle = '#3fb68b'; c.fillRect(0, 0, W, H); c.strokeStyle = '#0f1a23'; c.lineWidth = W * 0.12; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.22, H * 0.52); c.lineTo(W * 0.43, H * 0.73); c.lineTo(W * 0.8, H * 0.3); c.stroke(); }, { kind: 'card', colour: '#3fb68b', thick: 0.02 });
    return group(place(mark, [0, 0.012, 0], [-90, 0, 0]));
  });

  // The spool that unrolls across the desk and leaves the strip behind it.
  const spool = group(place(rod(0.17, 0.9, paper), [0, 0.17, 0], [90, 0, 0]), place(rod(0.04, 1.02, steel), [0, 0.17, 0], [90, 0, 0]), place(ball(0.055, marker), [0, 0.17, 0.54]));
  const desk = place(box(14, 0.16, 10, cloth, 0.03), [0, -0.08, -0.5]);
  const lamp = group(place(rod(0.26, 0.06, steel), [0, 0.03, 0]), place(rod(0.03, 1.6, steel), [0, 0.8, 0]), place(rod(0.3, 0.26, surface('lacquer', '#ffb020'), 0.14), [0.3, 1.55, 0.1], [0, 0, 35]), place(rod(0.02, 0.4, steel), [0.15, 1.58, 0.05], [0, 0, -75]));
  place(lamp, [-3.4, 0, -1.3]);
  const pencil = place(group(place(rod(0.025, 0.9, marker), [0, 0.025, 0], [0, 0, 90]), place(rod(0.025, 0.1, surface('wood', '#c99a63'), 0.004), [0.5, 0.025, 0], [0, 0, -90])), [-3.3, 0, -0.1], [0, 35, 0]);

  const all = [spool, ...strip, ...cuts, torn, out, reader, popup, open, closed, ...kinds, ...tags, ...checks];
  all.forEach((t) => { t.visible = false; });
  kit.set('desk', desk, hero, lamp, pencil, ...all);
  return { hero, lamp, pencil, spool, strip, cuts, torn, out, p1, p2, reader, popup, open, closed, kinds, tags, checks, desk,
    place: { set: 'desk', thing: hero, light: { from: 'lamp', key: { colour: '#ffffff' } }, room: { kind: 'table', colour: '#0f1a23' } },
    css: `.head{position:absolute;left:100px;top:70px;width:1720px} .head h2{margin:0;font-size:84px;line-height:1.05}
      .voice{position:absolute;left:100px;bottom:64px;width:1720px;text-align:center;font-size:40px;color:var(--quiet)}
      .note{position:absolute;left:100px;bottom:26px;font-size:24px;color:var(--quiet)}` };
};
