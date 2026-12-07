// hud.js — the counter the house keeps, and the words it speaks in.
//
// The top bar never leaves: wrong guesses on the left (the number Silas
// will quote), the room in the middle, and the story's progress on the
// right as four small lamps — vine, drawer, steam, sundial. Toasts are
// the house's short voice; the dialogue box is for people.

const ROOM_NAMES = {
  cover: 'THE HOUSE THAT LEARNS',
  hall: 'The Hall',
  kitchen: 'The Kitchen',
  garden: 'The Garden',
  vault: 'Below the Garden',
};

export function drawHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 5, 0.85)';
  ctx.fillRect(0, 0, 960, 34);
  ctx.strokeStyle = '#5a4630';
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(960, 34);
  ctx.stroke();

  ctx.fillStyle = '#e8c87a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`WRONG GUESSES: ${state.wrongGuesses}`, 14, 22);

  ctx.fillStyle = '#e8ddc9';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ROOM_NAMES[state.room] ?? state.room, 480, 22);
  ctx.textAlign = 'left';

  const lamps = [
    ['VINE', state.flags.vineOpen],
    ['DRAWER', state.flags.drawerOpen],
    ['STEAM', state.flags.steamRisen],
    ['1911', state.flags.sundialSet],
  ];
  ctx.font = '11px Georgia, serif';
  lamps.forEach(([label, lit], i) => {
    const x = 700 + i * 64;
    ctx.fillStyle = lit ? '#e8c87a' : '#4a4033';
    ctx.beginPath();
    ctx.arc(x, 17, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lit ? '#e8ddc9' : '#6f624d';
    ctx.fillText(label, x + 9, 21);
  });
  ctx.restore();
}

export function drawToast(ctx, state, now) {
  if (!state.toast || now > state.toastUntil) return;
  ctx.save();
  ctx.font = 'italic 15px Georgia, serif';
  const width = Math.min(880, ctx.measureText(state.toast).width + 36);
  const x = (960 - width) / 2;
  const y = 424;
  ctx.fillStyle = 'rgba(16, 12, 7, 0.92)';
  ctx.strokeStyle = '#5a4630';
  roundRect(ctx, x, y, width, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8ddc9';
  ctx.textAlign = 'center';
  ctx.fillText(state.toast, 480, y + 25);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  ctx.save();
  const x = 56;
  const y = 348;
  const w = 520;
  const h = 110;
  ctx.fillStyle = 'rgba(14, 11, 7, 0.95)';
  ctx.strokeStyle = '#8a6f45';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e8c87a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(state.dialogue.speaker.toUpperCase(), x + 20, y + 30);

  ctx.fillStyle = '#f0e6d2';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, state.dialogue.text, x + 20, y + 58, w - 40, 22);

  ctx.fillStyle = '#9a8c72';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue', x + w - 16, y + h - 12);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawTitle(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8, 6, 4, 0.55)';
  ctx.fillRect(0, 44, 960, 120);
  ctx.fillStyle = '#f0e6d2';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE HOUSE THAT LEARNS', 480, 100);
  ctx.fillStyle = '#cbbf9e';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('it remembers every wrong guess — click the door to come in', 480, 132);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawEndingBanner(ctx, state) {
  if (!state.flags.ending) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8, 6, 4, 0.6)';
  ctx.fillRect(0, 60, 960, 110);
  ctx.fillStyle = '#f0e6d2';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText(state.flags.ending === 'bloom' ? 'ENDING — THE BLOOM' : 'ENDING — THE QUIET DOOR', 480, 112);
  ctx.fillStyle = '#cbbf9e';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(
    state.flags.ending === 'bloom'
      ? 'the moonvine opens over an open vault, and the house approves of you'
      : 'you left the secret shut, and the house respects a closed door',
    480,
    142,
  );
  ctx.textAlign = 'left';
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cursorY = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cursorY);
}
