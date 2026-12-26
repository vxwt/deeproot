# Summit Drift v3

Drive the Veloce 86 coupe or the Kairo XR sedan through Val d’Oro, a 6 km mountain pass with 12 gates. Avoid traffic and falling rocks. You have 32 seconds to reach the first gate. Each of the first 11 gates adds 11 seconds. Choose **Practice** to drive without a deadline.

## Play

Open `index.html` in a WebGL 2 browser. All graphics, fonts, controls and synthesized sound are inside the file. You can play offline. The game saves settings, the highest timed score and the fastest finish locally when browser storage is available.

| Action | Keyboard |
| --- | --- |
| Select the other car in the menu | X or click the car name |
| Change paint in the menu | Left or right arrow, or select a color |
| Start or resume | Enter |
| Accelerate and brake | W and S or up and down arrows |
| Steer | A and D or left and right arrows |
| Drift | Tap Space while steering above 33 km/h |
| Nitro | Hold Shift while moving |
| Change camera | C |
| Change field of view | V |
| Pause or resume | P or Esc |
| Restart | R |
| Sound | M |
| Fullscreen on supported browsers | F |
| Help from the menu or pause screen | H |

The first race starts in the cockpit. Use **C** or tap the camera icon to cycle through the hood, bumper and two chase views, then back to the cockpit. The game remembers your camera and vehicle on this device when local storage is available.

## Drifting in the game

In **Practice**, accelerate toward a bend. Turn briefly and tap **Space**. Keep the gas on and ease the steering toward center. The slide can continue through a curve after you release Space. Steer briefly in the opposite direction to catch it, or lift off the gas to restore grip. The coupe responds more quickly. The sedan can carry a slightly larger slide angle.

On a phone or tablet, turn sideways, hold **GAS** and steer with the arrows. Slide your thumb over to **DRIFT** as you turn, then return to **GAS** to hold the slide. Touch drift applies throttle for you.

Score increases with speed and slip angle. Link slides within 1.55 seconds to keep a multiplier of up to 8×. Drifting charges nitro. Hitting traffic, rocks or a guardrail resets the combo. Tap or hold **NITRO** on the exit.

## Graphics

The pause screen shows the most recent frame rate after a second of driving. Select **Graphics** to cycle through three presets.

- **Auto** adjusts the 3D resolution as frame times change. Text and controls stay at a separate, sharper resolution.
- **Low** reduces the reflection resolution and the distance at which small objects appear. It also removes the full-screen nitro blur.
- **High** increases the resolution budget and draws distant details and reflections farther down the road.

Each car has its own curved body, mapped body panels, wheels, lighting and glass. Both cars share layered cockpit artwork, with a steering wheel and live instruments that react to the simulation. Nearby traffic uses spinning wheels on Auto and High. Distant cars and reflections use simpler geometry. Road reflections use a second camera pass with simplified geometry. The changing light and shade on the road come from a projected canopy texture. The sky and trees use embedded image textures. No network requests or API keys are needed.

## Publish on GitHub Pages

1. Extract the ZIP and upload its contents at the top level of your repository. Keep the included `index.html` in the root so Pages can open it directly.
2. Open **Settings → Pages** and choose **Deploy from a branch**.
3. Select the branch holding the game, choose **/(root)** and save.

See [GitHub’s publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for hosting options.

## Edit and rebuild

The ZIP includes the ready-to-play page and its editable source. After changing files in `src/`, run `node build.cjs` in the extracted project folder with Node.js 20 or newer. The script writes a fresh `index.html` in that folder and checks the JavaScript syntax. No package installation is needed.

- `race.js` controls the route, timers, traffic, drift scoring, nitro and collisions.
- `graphics.js`, `car.js`, `course.js` and `render.js` draw the car, scenery, wet road, cameras and effects.
- `main.js`, `hud.js` and `audio.js` handle input, menus, instruments and sound.
- `src/license.txt` contains the licenses for Barlow Condensed and Inter. The HTML includes copies of these notices.

The vehicles and route are fictional. The game uses procedural WebGL geometry and generated textures. The handling is designed for arcade play. Run `node test-drift.cjs` to test slide entry, throttle, countersteering, combo expiry and low-speed behavior for both cars.
