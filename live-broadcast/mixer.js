// A silent mic check. Levels belong to this desk only, independent of the studio soundtrack.
(() => {
  const bank = document.getElementById('bank');
  const readout = document.getElementById('mix-readout');
  const instruction = readout.textContent;
  const initial = [58, 73, 45, 64, 34, 58, 63];
  const levelText = value => {
    if (!value) return '−∞ dB';
    // Keep the fine adjustment range around unity, with 6 dB of headroom.
    const db = Math.round(value < 30 ? -60 + value * 1.4 : value < 80 ? (value-80)*.36 : (value-80)*.3);
    return (db > 0 ? '+' : '') + db + ' dB';
  };
  let clearTimer;
  function indicate(text) {
    clearTimeout(clearTimer);
    readout.textContent = text;
    clearTimer = setTimeout(() => { readout.textContent = instruction }, 2000);
  }
  initial.forEach((start, i) => {
    const name = 'Mic ' + (i+1);
    const mute = document.createElement('button');
    mute.type = 'button';
    mute.className = 'led';
    mute.textContent = 'M';
    mute.setAttribute('aria-label', 'Mute mic ' + (i+1));
    mute.style.left = (10.6+i*11.04) + '%';
    const channel = document.createElement('div');
    channel.className = 'channel';
    channel.style.left = (8.5+i*11.63) + '%';
    channel.style.setProperty('--tilt', (i-3)*3.6+'deg');
    channel.innerHTML = '<span class="rail"></span><span class="meter"></span><span class="cap"></span>';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.value = start;
    slider.setAttribute('aria-orientation','vertical');
    slider.setAttribute('aria-label', name + ' level');
    channel.append(slider);
    bank.append(mute, channel);
    let muted = false;
    const status = () => name + ' · ' + (muted ? 'Muted · ' : '') + levelText(slider.valueAsNumber);
    function sync() {
      const value = slider.valueAsNumber;
      mute.setAttribute('aria-pressed', String(muted));
      mute.title = (muted ? 'Unmute ' : 'Mute ') + name.toLowerCase();
      channel.classList.toggle('muted', muted);
      channel.style.setProperty('--level', (86-.72*value) + '%');
      channel.style.setProperty('--signal', (muted ? 0 : value) + '%');
      slider.setAttribute('aria-valuetext',levelText(value) + (muted ? ', muted' : ''));
    }
    const report = () => indicate(status());
    slider.addEventListener('input', () => { sync(); report() });
    mute.addEventListener('click', () => { muted=!muted; sync(); report() });
    for (const control of [slider, mute]) {
      control.addEventListener('pointerenter', report);
      control.addEventListener('focus', report);
    }
    sync();
  });
})();
