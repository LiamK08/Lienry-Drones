/**
 * The header's colours over the home film until the app's own script takes over (Nav.tsx), or for good if it
 * never arrives (a slow or a blocked download): past the film the bar turns white, as it does when live. The
 * server draws the bar in white type for the film, so without this it would be white on white further down.
 * Runs in the head; Nav.module.css reads the attribute, and Nav clears it and marks the bar live.
 */
export const barScript = `(function(){var d=document.documentElement;function f(){var h=document.querySelector("body > header"),b=document.querySelector('#main [data-tone="film"]');if(!h||!b)return;if(h.hasAttribute("data-live"))return removeEventListener("scroll",f);d.toggleAttribute("data-past-film",b.getBoundingClientRect().bottom<h.offsetHeight)}addEventListener("scroll",f,{passive:true});addEventListener("DOMContentLoaded",f)})();`;
