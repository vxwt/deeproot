const fs=require('fs'),txt=x=>fs.readFileSync('src/'+x,'utf8'),data=x=>fs.readFileSync('src/'+x).toString('base64');
const logic=['race','graphics','car','course','render','hud','audio','main'].map(file=>'\n// '+file+'\n'+txt(file+'.js')).join('\n');
const icons='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 58 58"><rect width="58" height="58" rx="12" fill="#0b121b"/><path d="M3 42L21 17L26 24L13 42Z" fill="#ff6228"/><path d="M18 42L35 16L54 42H42L35 31L28 42Z" fill="white"/></svg>';
const template=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#0a111b">
<title>Summit Drift • Val d’Oro</title>
<meta name="description" content="A 6 km mountain time attack. Drift through the pass, recharge nitro and beat all 12 gates.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icons)}">
<style>
@font-face{font-family:Race;src:url(data:font/ttf;base64,${data('face.ttf')}) format('truetype')}
@font-face{font-family:UI;src:url(data:font/ttf;base64,${data('ui.ttf')}) format('truetype')}
*{margin:0;padding:0;box-sizing:border-box;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
body,html{background:#080f19;overflow:hidden;overscroll-behavior:none;width:100%;height:100%;color:white;font:16px UI,Arial,sans-serif}
canvas,#loading{position:fixed;inset:0;width:100%;height:100%;display:block}
#loading{display:flex;align-items:center;justify-content:center;flex-direction:column;background:#080f19;text-align:center;gap:12px;padding:10vw}
#loading[hidden]{display:none}
#loading div{font:clamp(42px,10vw,112px) Race,sans-serif}
#loading span{color:#ff6228}#loading p{letter-spacing:3px;font-size:12px}
</style>
</head>
<body>
<canvas id="world" aria-hidden="true"></canvas>
<canvas id="dashboard" role="application" aria-label="Summit Drift. Enter starts the timed course. WASD drives, Space drifts, Shift boosts, C changes camera, P pauses, H shows help on the menu."></canvas>
<div id="loading"><div>SUMMIT <span>DRIFT</span></div><p>LOADING THE PASS</p><noscript>Enable JavaScript to play.</noscript></div>
<script>
(()=>{
'use strict';
const assets=${JSON.stringify(['sky','tree','stone','dash','wheel','coupe','sedan','front'].map(x=>'data:image/webp;base64,'+data(x+'.webp')))};
${logic}
})();
</script>
<!-- Bundled fonts
${txt('license.txt').replace(/--/g,'==')}
-->
</body></html>`;
fs.writeFileSync('index.html',template);
new Function(template.split('<script>')[1].split('</script>')[0]);
console.log('Built and parsed',Buffer.byteLength(template));
