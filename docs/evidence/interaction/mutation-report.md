# Mutation report

Run: 2026-11-10T04:33:36.813Z

- M1: CAUGHT div#mut-cover | div#mut-cover 10 | intruder div#mut-cover
- M2: CAUGHT div#mut-grid 5 | div#mut-grid 1916010 | img.badge-id-photo -> section#hero.hero.band pos=relative z=auto section#hero.hero.band[relative/auto] < main#main[static/auto] < div.page-in[static/auto]
- M3: CAUGHT work opacity
- M4: CAUGHT {"stats":{"hidden":0,"in":0,"done":0,"forced":0},"distinct":1,"samples":0,"ticker":false}
- M5: CAUGHT drift0 1220 -> 1370 translateY(160px) | drift article.lift.project 1220 -> 1370 | drift article.lift.project 1220 -> 1370
- M6: CAUGHT scrollHeight 6003 -> 6123 | scrollHeight 6003 -> 6123 | scrollHeight 6003 -> 6123
- M7: CAUGHT will-change div.bento-a | transform div.bento-a matrix(1, 0, 0, 1, 0, 12)
- M8: CAUGHT {"stuck":["github none|none -> matrix(1, 0, 0, 1, -6, -6)|none"],"before":"none|none","after":"matrix(1, 0, 0, 1, -6, -6)|none"}
- M9: CAUGHT linkedin z 1 | github z 1 | x z 1 | wellfound z 1