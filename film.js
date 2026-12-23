/* The GymDesk film. Without this script the browser's own video controls show.
   With it, a still and one play button show first; the film loads only when someone presses play.
   PostHog gets film_play and film_finish, so we can see whether visitors watch it. */
document.querySelectorAll('.film').forEach((film) => {
  const video = film.querySelector('video');
  const button = film.querySelector('.film__play');
  const track = (event) => { if (window.posthog && posthog.capture) posthog.capture(event, { film: 'gymdesk' }); };
  const idle = () => { video.controls = false; button.hidden = false; };
  idle();
  button.addEventListener('click', () => {
    button.hidden = true;
    video.controls = true;
    video.focus({ preventScroll: true });
    video.play().catch(() => {}); // if the browser refuses, its own controls are there to press
    track('film_play');
  });
  video.addEventListener('ended', () => {
    track('film_finish');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    video.load(); // back to the still
    idle();
  });
});
