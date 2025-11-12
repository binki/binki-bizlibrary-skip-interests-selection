// ==UserScript==
// @name binki-bizlibrary-skip-interests-selection
// @version 1.0.0
// @homepageURL https://github.com/binki/binki-bizlibrary-skip-interests-selection
// @match https://*.bizlibrary.com/learner/*
// @require https://github.com/binki/binki-userscript-when-element-changed-async/raw/88cf57674ab8fcaa0e86bdf5209342ec7780739a/binki-userscript-when-element-changed-async.js
// @require https://github.com/binki/binki-userscript-when-element-query-selector-async/raw/0a9c204bdc304a9e82f1c31d090fdfdf7b554930/binki-userscript-when-element-query-selector-async.js
// ==/UserScript==

// Note: the match is a wildcard above because some site navigations are in-page (e.g., if you are in the profile
// page and then use the drop-down thing to select Home, no navigation occurs—it uses internal routing) even though
// many page navigations are actual browser-level navigations.

(async () => {
  while (true) {
    console.log(performance.now(), 'waiting for modals');
    const activeModals = await whenElementQuerySelectorAsync(document.body, 'div.dimmer.modals.visible.active');
    console.log(performance.now(), 'waiting for modal');
    const activeModal = await whenElementQuerySelectorAsync(activeModals, 'div.modal.active.front');
    if (activeModal.querySelector('button i.icon-upload-alt')) {
      console.log(performance.now(), 'clearing modal');
      // This is the modal we don’t like.
      activeModal.remove();
      activeModals.classList.remove('transition', 'visible', 'active');
      // The visibility is controlled by directly editing style which is normally clear so clear.
      activeModals.setAttribute('style', '');
      document.body.classList.remove('dimmed', 'scrolling');
      // The site disables global scrolling by setting the height in the body’s style which is normally clear so clear.
      document.body.setAttribute('style', '');
    } else {
      console.log(performance.now(), 'unrecognized modal, leaving alone and waiting for chanage.');
      // Wait for the active modal to change before rechecking conditions.
      await whenElementChangedAsync(activeModals);
    }
  }
})();
// Disable annoying animations which create an unavoidable flash.
(async () => {
  console.log(performance.now(), 'animation suppresser: waiting for modals');
  const modals = await whenElementQuerySelectorAsync(document.body, 'div.dimmer.modals');
  
  // The modals element itself will display when there are no active children in order to facilitate the animation.
  // Ensure the modals element remains hidden when it doesn’t have active modals.
  while (true) {
    const isDisplayed = !!modals.getAttribute('style') || modals.classList.contains('active') || modals.classList.contains('animating') || modals.classList.contains('visible');
    const shouldBeDisplayed = !!modals.querySelector(':scope > div.modal.active');
    if (isDisplayed !== shouldBeDisplayed) {
      console.log(performance.now(), `animation suppresser: updating modals to displayed=${shouldBeDisplayed}`);
      modals.setAttribute('style', shouldBeDisplayed ? 'display: flex !important;' : '');
      modals.classList.toggle('active', shouldBeDisplayed);
      modals.classList.remove('animating');
      modals.classList.toggle('visible', shouldBeDisplayed);
    }
    // We are so close to being able to avoid subtree here because most of the changes are done to attributes of
    // the modals. Not going to deal with the complication of that—just use subtree.
    await whenElementChangedAsync(modals);
  }
})();
