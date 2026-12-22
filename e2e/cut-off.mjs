/**
 * Names the controls and headings that run past the left or right edge of the screen.
 * Runs in the page. The app hides overflow, so the page width alone does not show it.
 * Rows of tabs are left out, because they are made to be swiped sideways.
 */
export function cutOff() {
  return [...document.querySelectorAll('button, input, h1, h2, h3, [role=tab], [role=switch]')]
    .filter((el) => {
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2 || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      return (box.right > innerWidth + 1 || box.left < -1) && !el.closest('[role=tablist]');
    })
    .map((el) => (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 60));
}
