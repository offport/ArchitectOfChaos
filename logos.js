// Project logos for the cards on the home page.
// One 48 x 48 drawing per project, in the site's own line style: thin square strokes in the
// ink colour, with one part in the accent red (class "a" for a red stroke, "af" for a red fill).
// They are inlined, so they follow the dark and light themes through theme.css (.plogo).
// A project picks its logo by name, or by a "logo" key in content.json.
(function (root) {
  var L = {
    // a ghost under a Wi-Fi arc, the signal dot red
    ghostportal:
      '<path d="M14 14a14 14 0 0 1 20 0"/><path d="M19 19a7 7 0 0 1 10 0"/>' +
      '<circle class="af" cx="24" cy="22.3" r="1.7"/>' +
      '<path d="M14 42V35a10 10 0 0 1 20 0v7l-2.5-3-2.5 3-2.5-3-2.5 3-2.5-3-2.5 3-2.5-3-2.5 3z"/>' +
      '<circle cx="20.5" cy="33" r="1.7"/><circle cx="27.5" cy="33" r="1.7"/>',
    // a phone doing the pointing, its cursor red
    ghosthand:
      '<path d="M13 4h22v40H13z"/><path d="M20 8h8"/><path d="M19 40.5h10"/>' +
      '<path class="a" d="M19.5 16l9.5 10-4.2.4 2.3 5.2-2.3 1-2.3-5.2-3 3.1z"/>',
    // a plate between a fork and a knife, the knife red
    macro:
      '<circle cx="24" cy="24" r="11"/>' +
      '<path d="M6 7v8h7V7M9.5 7v8M9.5 15v26"/>' +
      '<path class="a" d="M38 7h5v13h-5zM40.5 20v21"/>',
    // a dumbbell, its grip red. Solid weights, so it does not read as the
    // thin-plate barbell already used for muscledeck.
    train:
      '<path d="M8 13h8v22H8zM32 13h8v22h-8z"/>' +
      '<path class="a" d="M16 21h16v6H16z"/>',
    // a NAS with three bays worn as a belt buckle, two of its lights red
    oraclenas:
      '<path d="M14 10h20v28H14z"/><path d="M14 19.3h20M14 28.7h20"/><path d="M3 20h11M3 28h11M34 20h11M34 28h11"/>' +
      '<path d="M18 14.6h7M18 24h7M18 33.4h7"/><path class="af" d="M28 13h3v3h-3zM28 22.5h3v3h-3z"/><path d="M28 32h3v3h-3z"/>',
    // a terminal prompt with a red cursor and a status lamp
    ssh:
      '<path d="M5 9h38v30H5z"/><path d="M5 16h38"/><path d="M12 23l6 5-6 5"/>' +
      '<path class="a" d="M22 33h9"/><path class="af" d="M36 11h3v3h-3z"/>',
    // a keyboard on a cable, the space bar lit
    keylink:
      '<path d="M4 17h40v21H4z"/><path d="M24 17v-6h11V4"/>' +
      '<path d="M9 23h3M15 23h3M21 23h3M27 23h3M33 23h3M39 23h1M9 28h3M15 28h3M21 28h3M27 28h3M33 28h3M39 28h1"/>' +
      '<path class="a" d="M14 33h20"/>',
    // a pulse line on a chart
    vitals:
      '<path d="M5 8h38v32H5z"/><path d="M5 34h3M5 14h3M12 40v3M24 40v3M36 40v3"/>' +
      '<path class="a" d="M5 25h9l4-9 6 18 4-12 3 3h12"/><circle class="af" cx="43" cy="25" r="2"/>',
    // a belt buckle with a lit hub, and a gadget pod on each side
    utilitybeyond:
      '<circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="4.5"/><path d="M24 9v5M24 34v5"/>' +
      '<path d="M3 16h8v16H3zM37 16h8v16h-8z"/><path d="M11 24h3M34 24h3M40 20h5M40 28h5M3 28h5"/>' +
      '<path class="a" d="M3 20h5"/><circle class="af" cx="24" cy="24" r="2"/>',
    // a ship under a red bloom in the dark
    voidbloom:
      '<path d="M24 27l8 15H16z"/><path d="M24 34v4"/><path d="M6 24h2M40 31h2M9 38h2M39 8h2M7 9h2"/>' +
      '<path class="a" d="M24 4v16M16 12h16M18.3 6.3l11.4 11.4M29.7 6.3L18.3 17.7"/><circle class="af" cx="24" cy="12" r="2.5"/>',
    // a box in red chains, locked in the middle
    cipherbox:
      '<path d="M10 10h28v28H10z"/><path class="a" stroke-dasharray="6 3" d="M5 5l13 13M43 5L30 18M5 43l13-13M43 43L30 30"/>' +
      '<path d="M18 18h12v12H18z"/><path class="af" d="M22 21h4v4h-1v3h-2v-3h-1z"/>',
    // a file with a red gene on it
    filedna:
      '<path d="M10 5h20l8 8v30H10z"/><path d="M30 5v8h8"/>' +
      '<path class="a" d="M18 18c0 5 12 5 12 10s-12 5-12 10M30 18c0 5-12 5-12 10s12 5 12 10M20 19h8M20 28h8M20 37h8"/>',
    // a fish caught in an envelope
    phishbasket:
      '<path d="M6 21L24 7l18 14"/><path d="M6 21v22h36V21L24 34z"/>' +
      '<path class="a" d="M12 20q9-10 19 0-10 10-19 0zM31 20l7-6v12z"/>',
    // a globe, and the trail traced across it
    packetautopsy:
      '<circle cx="24" cy="24" r="17"/><ellipse cx="24" cy="24" rx="7.5" ry="17"/><path d="M7 24h34"/>' +
      '<path class="a" stroke-dasharray="4 3" d="M14 34Q19 8 36 15"/><path class="af" d="M10 31h7v7h-7zM33 11h7v7h-7z"/>',
    // a folder, with one file lifted out of it
    filedeck:
      '<path d="M5 13h14l4 5h20v22H5z"/><path d="M5 24h38"/>' +
      '<path class="a" d="M27 6h10l4 4v10H27z"/>',
    // a film frame and the arrow that pulls it down
    vidgrab:
      '<path d="M5 9h38v24H5z"/><path d="M11 9v24M37 9v24M5 15h6M5 27h6M37 15h6M37 27h6"/>' +
      '<path class="a" d="M24 14v22M18 30l6 6 6-6"/><path d="M12 42h24"/>',
    // a dumbbell: two pairs of plates, and the bar that takes the load
    muscledeck:
      '<path d="M9 16v16M15 11v26M33 11v26M39 16v16"/><path d="M4 24h5M39 24h5"/>' +
      '<path class="a" d="M15 24h18"/>',
    // a tower with floors, and a bolt through it
    powertower:
      '<path d="M15 42V15l9-9 9 9v27z"/><path d="M15 24h5M28 24h5M15 33h5M28 33h5"/>' +
      '<path class="a" d="M26 14l-5 11h6l-5 11"/>',
    // two people, one nudging the other
    nudge:
      '<circle cx="13" cy="24" r="7"/><circle cx="35" cy="24" r="7"/>' +
      '<path class="a" d="M20 24h8M25 20.5l3.5 3.5-3.5 3.5"/>' +
      '<path d="M8 40h10M30 40h10"/>',
    // a fingerprint, with one idea at its core
    headprint:
      '<path d="M8 34V24a16 16 0 0 1 32 0v10"/><path d="M13 38V24a11 11 0 0 1 22 0v14"/>' +
      '<path d="M18 41V24a6 6 0 0 1 12 0v17"/><path class="a" d="M24 24v18"/>',
    // a globe, its meridian, and the hands of a clock
    meridian:
      '<circle cx="24" cy="24" r="17"/><ellipse cx="24" cy="24" rx="7.5" ry="17"/><path d="M7 24h34"/>' +
      '<path class="a" d="M24 24V12M24 24l8 5"/>',
    // the Markdown mark: an M and a down arrow
    markdownpad:
      '<path d="M5 11h38v26H5z"/><path d="M11 31V17l6 7 6-7v14"/>' +
      '<path class="a" d="M33 17v13M28 25.5l5 5 5-5"/>',
    // a cut crystal
    kryptoniteprofile:
      '<path d="M9 18l8-10h14l8 10-15 24z"/><path d="M9 18h30M17 8l-2 10 9 24M31 8l2 10-9 24"/>' +
      '<path class="a" d="M17 8l7 10 7-10"/>',
    // a planet and its ring
    atlas:
      '<circle cx="24" cy="24" r="10"/>' +
      '<path d="M14.6 27.4C8 30 4.3 32.7 5 34.6c1 2.8 10.4 1.3 20.9-2.5S44 22.9 43 20.2c-.7-1.9-5.2-1.8-11.3-.3"/>' +
      '<circle class="af" cx="39" cy="10" r="2.5"/>',
    // books on a shelf, one of them the one you are reading
    shelf:
      '<path d="M5 41h38"/><path d="M9 41V13h6v28M15 41V9h7v32"/><path class="a" d="M22 41V16h6v25"/>' +
      '<path d="M30.5 41l-5.8-24.3 5.8-1.4L37 41"/>',
    // a key, and the swap
    rebind:
      '<path d="M7 7h34v34H7z"/><path d="M12 11h24v22H12z"/>' +
      '<path class="a" d="M17 18.5h14M27.5 15l3.5 3.5-3.5 3.5M31 26h-14M20.5 22.5L17 26l3.5 3.5"/>'
  };

  function key(name) { return String(name || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function has(name) { return Object.prototype.hasOwnProperty.call(L, key(name)); }
  function build(name) {
    var k = key(name);
    if (!Object.prototype.hasOwnProperty.call(L, k)) return "";
    return '<svg class="plogo" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + L[k] + "</svg>";
  }

  root.AOC_LOGOS = { build: build, has: has, keys: function () { return Object.keys(L); } };
})(typeof window !== "undefined" ? window : this);
