# Mutation report

Run: 2026-11-10T12:39:02.293Z

- M1: CAUGHT div#mut-cover | div#mut-cover 10 | intruder div#mut-cover
- M2: CAUGHT div#mut-grid 5 | div#mut-grid 1895085 | img.badge-id-photo -> div.badge-strip pos=relative z=auto div.badge-strip[relative/auto] < div.badge-face[relative/1] < div.badge.lift[relative/auto] < div.badge-sway[static/auto] < div.badge-drag[static/auto] < div.badge-drop[static/auto]
- M3: CAUGHT work opacity
- M4: CAUGHT {"stats":{"hidden":0,"in":41,"done":1,"forced":0},"distinct":1,"samples":0,"ticker":false}
- M5: CAUGHT drift0 1187 -> 1347 translateY(160px) | drift article.lift.project 1187 -> 1347 | drift article.lift.project 1187 -> 1347
- M6: CAUGHT scrollHeight 6327 -> 6447 | scrollHeight 6327 -> 6447 | scrollHeight 6327 -> 6447
- M7: CAUGHT will-change div.bento-a | transform div.bento-a matrix(1, 0, 0, 1, 0, 12)
- M8: CAUGHT {"stuck":["github none|none -> matrix(1, 0, 0, 1, -6, -6)|none"],"before":"none|none","after":"matrix(1, 0, 0, 1, -6, -6)|none"}
- M9: CAUGHT linkedin z 1 | github z 1 | x z 1 | wellfound z 1