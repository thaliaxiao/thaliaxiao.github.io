/* Mount the approved detail page inside the existing Film & Editing carousel. */
(() => {
  let frame = null, previousFocus = null;
  const origin = new URL(document.baseURI).origin;
  function closeDreaming(restoreFocus = true) {
    if (!frame) return;
    const film=frame.contentDocument?.querySelector('video[data-project-teaser]');
    if(film)frame.contentWindow.teaserPlayer?.stop(film);
    frame.remove();
    frame = null;
    previewMain.inert = false;
    if (restoreFocus) {
      if (previousFocus?.isConnected && previewMain.contains(previousFocus)) previousFocus.focus({preventScroll:true});
      else stage.focus({preventScroll:true});
    }
  }
  window.openDreaming = function () {
    if (frame) return;
    previousFocus = document.activeElement;
    const keyboard = previousFocus?.matches(':focus-visible');
    stopPreview();
    cancelHover();
    frame = document.createElement('iframe');
    frame.name = 'thalia-still-dreaming';
    frame.title = 'Are You Really Awake? project';
    frame.allow = 'autoplay; fullscreen';
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100dvh;z-index:1500;border:0;background:#edb9d9';
    frame.src = '/still-dreaming/';
    previewMain.inert = true;
    document.body.append(frame);
    frame.addEventListener('load', () => {
      if (!frame) return;
      const target = keyboard ? frame.contentDocument?.querySelector('.back') : frame;
      target?.focus({preventScroll:true});
    }, {once:true});
  };
  window.addEventListener('message', e => {
    if (e.source === parent && e.data === 'leave') { closeDreaming(false); return; }
    if (!frame || e.source !== frame.contentWindow || e.origin !== origin) return;
    if (e.data === 'still-dreaming:back') closeDreaming();
    if (e.data === 'still-dreaming:home') {
      closeDreaming(false);
      if (inStudio) parent.postMessage('studio', '*');
      else location.href = '/';
    }
  });
})();
