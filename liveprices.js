/* RAYO DIECAST PRO v3.44 — PRECIOS EN VIVO
   Precios de ventas reales completadas en Mercari, investigados por Rayo (filtro de
   vendidos, variante exacta verificada por código/color/set). Son PRECIOS DEL ARTÍCULO,
   sin envío. Mercari no muestra la fecha de cada venta: la fecha que se guarda es la
   de la revisión (fetched); la última venta (lastSale) es la fecha aproximada derivada
   del tiempo relativo que muestra Mercari ('Sold 9h ago'), no una fecha impresa — solo
   aparece cuando Mercari mostró ese tiempo. Estos datos viajan CON la app y se
   actualizan con cada publicación (rotación de precios); la app nunca inventa una venta.
   Sin ventas recientes = sin registro aquí, y el auto muestra solo su guía estimada.
   Cobertura: 94 autos de la rotación (25 nov–4 dic 2026, n=1–2 por auto) + 6 Chase/STH
   con n=6 ventas verificadas el 4 dic 2026 (Supra, Eclipse, RX-7, Charger, Firebird 400, F40).
   Formato por auto: {median, low, high, n, prices[], fetched, source, lastSale, history:[{d,m}]}
   CATALOG_UPDATED = fecha de la última actualización del catálogo. */
window.CATALOG_UPDATED = "2026-12-07";
window.LIVE_PRICES = {
"350z-racing24":{"median":13.97,"low":10.83,"high":17.1,"n":2,"prices":[10.83,17.1],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":13.97}]},
"350z-td26":{"median":7.5,"low":5,"high":8,"n":5,"prices":[5,6,7.5,8,8],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":7.5}]},
"370z-19ff":{"median":11,"low":10.45,"high":12,"n":3,"prices":[10.45,11,12],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":11}]},
"370z-20ff":{"median":5.96,"low":3.3,"high":17.14,"n":4,"prices":[3.3,4.22,7.69,17.14],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":5.96}]},
"ae86-trueno-24e":{"median":8.96,"low":6,"high":13,"n":14,"prices":[6,13],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":8.96}]},
"amg-gt-20ff":{"median":5.5,"low":4,"high":7.3,"n":5,"prices":[4,5,5.5,6,7.3],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":5.5}]},
"bmw-m3-e46-23c":{"median":8.12,"low":5.86,"high":14.99,"n":25,"prices":[5.86,14.99],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":8.12}]},
"bmw-m3-e46-24f":{"median":8,"low":8,"high":8,"n":1,"prices":[8],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":8}]},
"bmw-m5-23d":{"median":10,"low":7.6,"high":15,"n":13,"prices":[7.6,15],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":10}]},
"buick-gn-19ff":{"median":8.5,"low":8.5,"high":8.5,"n":1,"prices":[8.5],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":8.5}]},
"camaro67-offroad-23a":{"median":8,"low":2.92,"high":13.98,"n":7,"prices":[2.92,13.98,6,9],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":8}]},
"camaro69-23b":{"median":9,"low":3.49,"high":13,"n":25,"prices":[3.49,13,8,11],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":9}]},
"camaro73-villains25":{"median":6.49,"low":5.98,"high":7,"n":2,"prices":[5.98,7],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":6.49}]},
"cayman-women24":{"median":11,"low":6,"high":23.5,"n":4,"prices":[6,7,15,23.5],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":11}]},
"ccxr-25l":{"median":9.33,"low":4.91,"high":24.7,"n":10,"prices":[4.91,24.7,24.7],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":9.33}]},
"challenger-drift-21ff":{"median":9,"low":6,"high":11,"n":7,"prices":[6,7,8.99,9,10,10,11],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":9}]},
"charger-chase":{"median":26.89,"low":22.49,"high":30,"n":6,"prices":[26.77,27.55,30,27,25,22.49],"fetched":"2026-12-04","source":"Mercari","lastSale":"2026-12-02","history":[{"d":"2026-12-04","m":26.89}]},
"charger-hellcat-wb-23b":{"median":9.48,"low":3.8,"high":14,"n":26,"prices":[3.8,14],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":9.48}]},
"charger68-dom24":{"median":7.72,"low":5,"high":20,"n":6,"prices":[5,20,20],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":7.72}]},
"chevelle-dom24":{"median":8.33,"low":2.91,"high":16,"n":5,"prices":[7.5,16,2.91,7.5,8.33,15,16],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":8.33}]},
"civic-eg-course25":{"median":8.5,"low":6.99,"high":10,"n":2,"prices":[6.99,10],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":8.5}]},
"corvette-gs-21ff":{"median":6,"low":2.3,"high":9,"n":3,"prices":[2.3,6,9],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":6}]},
"corvette-women24":{"median":6.07,"low":6,"high":9,"n":3,"prices":[6,6.07,9],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":6.07}]},
"cuda-aar-24e":{"median":8.99,"low":6,"high":13,"n":12,"prices":[6,13],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":8.99}]},
"datsun240z-course25":{"median":4.95,"low":4.95,"high":4.95,"n":1,"prices":[4.95],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":4.95}]},
"db9-villains25":{"median":13.3,"low":13.3,"high":13.3,"n":1,"prices":[13.3],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":13.3}]},
"defender110-23d":{"median":6,"low":4,"high":12,"n":9,"prices":[4,12],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":6}]},
"defender90-24g":{"median":6.5,"low":3.5,"high":12,"n":12,"prices":[3.5,12,3.5],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":6.5}]},
"eclipse-brian25":{"median":28,"low":26,"high":30,"n":2,"prices":[26,30],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":28}]},
"eclipse-chase":{"median":32.5,"low":27,"high":38,"n":6,"prices":[34,38,34.99,27,30.16,31],"fetched":"2026-12-04","source":"Mercari","lastSale":"2026-12-04","history":[{"d":"2026-12-04","m":32.5}]},
"elcamino-decades24":{"median":5.38,"low":5,"high":5.75,"n":2,"prices":[5,5.75],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":5.38}]},
"escort-brian25":{"median":10,"low":9,"high":11,"n":2,"prices":[9,11],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":10}]},
"fairlane-villains25":{"median":8.25,"low":4.5,"high":12,"n":2,"prices":[4.5,12],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":8.25}]},
"fj43-24g":{"median":7.49,"low":6.52,"high":11,"n":6,"prices":[6.52,11],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":7.49}]},
"fj60-23b":{"median":8,"low":1,"high":13,"n":21,"prices":[1,13,4,10.5],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":8}]},
"fleetline-dom24":{"median":7,"low":4.75,"high":7.99,"n":7,"prices":[4.75,7.99],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":7}]},
"ford-rs200-24e":{"median":7.66,"low":4,"high":20.36,"n":12,"prices":[4,20.36,6,10,20.36],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":7.66}]},
"gallardo-23d":{"median":9.99,"low":5,"high":14,"n":21,"prices":[5,14],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":9.99}]},
"gallardo-560-20ff":{"median":6.5,"low":3.47,"high":10,"n":6,"prices":[3.47,5,6,7,10,10],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":6.5}]},
"giulia-gta-23c":{"median":4.82,"low":2.86,"high":10,"n":10,"prices":[2.86,10],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":4.82}]},
"gr-supra-25l":{"median":10,"low":8.99,"high":11,"n":2,"prices":[8.99,11],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":10}]},
"gran-torino-24f":{"median":8,"low":5.7,"high":14.25,"n":15,"prices":[5.7,14.25],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":8}]},
"grandnational-decades24":{"median":6.62,"low":4.5,"high":12,"n":9,"prices":[4.5,12,12],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":6.62}]},
"gt3rs-racing24":{"median":5.99,"low":5.99,"high":5.99,"n":1,"prices":[5.99],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":5.99}]},
"gt40-women24":{"median":7.69,"low":7.69,"high":7.69,"n":1,"prices":[7.69],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":7.69}]},
"hummer-decades24":{"median":3.34,"low":2.7,"high":5.4,"n":4,"prices":[2.7,3.25,3.42,5.4],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":3.34}]},
"impala61-19ff":{"median":6.05,"low":5,"high":13.22,"n":8,"prices":[5,13.22,5,8,13.22],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":6.05}]},
"impala66-racing24":{"median":4.98,"low":4.98,"high":4.98,"n":1,"prices":[4.98],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":4.98}]},
"integra-gsr-23c":{"median":8.67,"low":4.99,"high":20,"n":46,"prices":[4.99,20],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":8.67}]},
"integra-gsr-24g":{"median":8,"low":8,"high":10,"n":5,"prices":[8,10,8.83],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":8}]},
"integra96-course25":{"median":8.5,"low":8.5,"high":8.5,"n":1,"prices":[8.5],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":8.5}]},
"jetta-decades24":{"median":11.25,"low":4.5,"high":15.2,"n":8,"prices":[7,15.2,4.5],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":11.25}]},
"lancer-evo-19ff":{"median":20,"low":17,"high":24.22,"n":3,"prices":[17,20,24.22],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":20}]},
"lexus-lfa":{"median":7.3,"low":5,"high":30,"n":15,"prices":[5,10,30],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":7.3}]},
"lm002-25l":{"median":6.69,"low":2.86,"high":9,"n":5,"prices":[2.86,9,2.86],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":6.69}]},
"lykan-23b":{"median":7.99,"low":5,"high":14,"n":9,"prices":[5,14,5,12],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":7.99}]},
"lykan-dom24":{"median":7,"low":4.28,"high":15,"n":7,"prices":[4.28,15,15],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":7}]},
"maxima-23c":{"median":10,"low":4.75,"high":20,"n":31,"prices":[4.75,20],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":10}]},
"mclaren-720s":{"median":4.89,"low":4,"high":8.57,"n":7,"prices":[4,8.57],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":4.89}]},
"mclaren-720s-20ff":{"median":6,"low":5.52,"high":6,"n":3,"prices":[5.52,6,6],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":6}]},
"mercedes-500-sel-24g":{"median":8,"low":4.14,"high":12,"n":6,"prices":[4.14,12],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":8}]},
"monte-carlo-19ff":{"median":10,"low":5.81,"high":12,"n":3,"prices":[5.81,10,12],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":10}]},
"monte-carlo-td26":{"median":7,"low":6.5,"high":8.75,"n":5,"prices":[6.5,7,7,8.13,8.75],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":7}]},
"mustang-boss302-24f":{"median":7.51,"low":3.8,"high":10.35,"n":20,"prices":[3.8,10.35],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":7.51}]},
"mustang-custom-23c":{"median":7.66,"low":3.7,"high":15.04,"n":24,"prices":[3.7,15.04],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":7.66}]},
"nova-ss-23d":{"median":6.9,"low":4,"high":8,"n":10,"prices":[4,8],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":6.9}]},
"nova66-course25":{"median":7.42,"low":5.84,"high":9,"n":2,"prices":[5.84,9],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":7.42}]},
"nova70-decades24":{"median":6.79,"low":5,"high":11.55,"n":6,"prices":[5,11.55,11.55],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":6.79}]},
"nsx-24e":{"median":10,"low":4.72,"high":13,"n":5,"prices":[4.72,8.81,10,12.35,13,4.72],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":10}]},
"pantera-racing24":{"median":3.87,"low":3.87,"high":3.87,"n":1,"prices":[3.87],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":3.87}]},
"plymouth-gtx-23b":{"median":6.8,"low":4.27,"high":12,"n":19,"prices":[4.27,12],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":6.8}]},
"porsche-718-gt4-23a":{"median":10,"low":5.7,"high":17,"n":39,"prices":[5.7,17,8,13],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":10}]},
"porsche-911-38-24g":{"median":9.02,"low":5,"high":12,"n":11,"prices":[5,12],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":9.02}]},
"road-runner-td26":{"median":5.37,"low":3.99,"high":7.5,"n":4,"prices":[3.99,4.74,5.99,7.5],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":5.37}]},
"roadrunner-25l":{"median":7,"low":4,"high":24.7,"n":5,"prices":[4,5,7,10,24.7],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":7}]},
"rx7-19ff":{"median":5.7,"low":5.7,"high":5.7,"n":1,"prices":[5.7],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":5.7}]},
"rx7-chase":{"median":32.5,"low":28,"high":43,"n":6,"prices":[40,43,28,30,29.74,35],"fetched":"2026-12-04","source":"Mercari","lastSale":"2026-12-01","history":[{"d":"2026-12-04","m":32.5}]},
"rx7-dom24":{"median":11.7,"low":7,"high":19,"n":6,"prices":[7,19],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":11.7}]},
"rx7-fd-23a":{"median":9.5,"low":3.54,"high":14.99,"n":9,"prices":[3.54,14.99,5.22,11],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":9.5}]},
"rx8-women24":{"median":21.6,"low":9,"high":34.2,"n":2,"prices":[9,34.2],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":21.6}]},
"s2000-villains25":{"median":11.5,"low":8,"high":15,"n":2,"prices":[8,15],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":11.5}]},
"s2000-women24":{"median":33.05,"low":30,"high":36.1,"n":2,"prices":[30,36.1],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":33.05}]},
"silvia-s13-td26":{"median":6.25,"low":4.83,"high":7,"n":5,"prices":[4.83,5.25,6.25,6.59,7],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":6.25}]},
"silvia-s14-25l":{"median":9.5,"low":6,"high":11.91,"n":6,"prices":[6,11.91,11.91],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":9.5}]},
"silvia-s15-24f":{"median":12.23,"low":8,"high":17,"n":9,"prices":[8,17],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":12.23}]},
"silvia-s15-td26":{"median":6,"low":5,"high":9.99,"n":5,"prices":[5,5.7,6,8,9.99],"fetched":"2026-12-01","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-01","m":6}]},
"skyline-bnr32-24e":{"median":8.07,"low":6,"high":13.99,"n":16,"prices":[6,13.99],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":8.07}]},
"skyline-bnr34-21ff":{"median":34.95,"low":24.99,"high":50,"n":5,"prices":[24.99,25,34.95,34.99,50],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":34.95}]},
"skyline-bnr34-23a":{"median":20,"low":7,"high":35,"n":19,"prices":[7,35,11,25],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":20}]},
"skyline34-brian25":{"median":27.48,"low":24.95,"high":30,"n":2,"prices":[24.95,30],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":27.48}]},
"soarer-24f":{"median":9,"low":6.32,"high":15,"n":11,"prices":[6.32,15],"fetched":"2026-11-28","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-28","m":9}]},
"sth-2026-ferrari-f40":{"median":145,"low":112,"high":167.19,"n":6,"prices":[167.19,154.32,149.99,140,125,112],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":145}]},
"sth-2026-firebird-400":{"median":58.5,"low":51,"high":72.5,"n":6,"prices":[72.5,55,51,69.99,57,60],"fetched":"2026-12-04","source":"Mercari","lastSale":"2026-12-04","history":[{"d":"2026-12-04","m":58.5}]},
"supra-23d":{"median":14,"low":8.5,"high":22.77,"n":8,"prices":[8.5,22.77],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":14}]},
"supra-chase":{"median":43.75,"low":40,"high":49.99,"n":6,"prices":[40,42.5,49.99,45,48.87,42],"fetched":"2026-12-04","source":"Mercari","lastSale":"2026-12-04","history":[{"d":"2026-12-04","m":43.75}]},
"supra-orange-brian25":{"median":28.87,"low":17,"high":40.74,"n":2,"prices":[17,40.74],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":28.87}]},
"supra-white-brian25":{"median":11,"low":11,"high":11,"n":1,"prices":[11],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":11}]},
"torino-20ff":{"median":5,"low":3,"high":11.55,"n":9,"prices":[3,11.55,3,9,11.55],"fetched":"2026-11-30","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-30","m":5}]},
"trackhawk-23a":{"median":11.4,"low":3,"high":16,"n":25,"prices":[3,16,7,15],"fetched":"2026-11-25","source":"Mercari","lastSale":null,"history":[{"d":"2026-11-25","m":11.4}]},
"veyron-course25":{"median":2.69,"low":2.69,"high":2.69,"n":1,"prices":[2.69],"fetched":"2026-12-04","source":"Mercari","lastSale":null,"history":[{"d":"2026-12-04","m":2.69}]}
};

/* v3.63: ventas verificadas por tienda para comparar en la ficha.
   Formato: window.STORE_SALES = { "<carId>": { "eBay": {median,low,high,n,fetched,source,lastSale}, "Whatnot": {...} } }
   Solo ventas reales completadas y verificadas, con fecha y fuente. Nunca precios
   de lista. Sin registro = la ficha muestra "Sin ventas" para esa tienda. */
window.STORE_SALES = {
  /* Venta real completada en eBay, verificada 08/12/2026: Supra Chase JHW78
     vendido el 14/11/2026 en $45.49 + $7.49 de envío = $52.98 entregado. */
  "supra-chase": { "eBay": { median: 45.49, low: 45.49, high: 45.49, n: 1, delivered: 52.98, fetched: "2026-12-08", source: "eBay, venta completada", lastSale: "2026-11-14" } },
  /* Packs completos caja cerrada, ventas completadas eBay verificadas 08/12/2026.
     HVX27: 1 venta $65 (24/04/2026). JCT92: 3 ventas $28 / $41.39 / $48.99.
     JMH16: sin ventas verificadas del pack completo = sin registro. */
  "pack-hvx27-10pack": { "eBay": { median: 65, low: 65, high: 65, n: 1, fetched: "2026-12-08", source: "eBay, venta completada del pack completo", lastSale: "2026-04-24" } },
  "pack-jct92-10pack": { "eBay": { median: 41.39, low: 28, high: 48.99, n: 3, fetched: "2026-12-08", source: "eBay, ventas completadas del pack completo", lastSale: "2026-05-24" } }
,
  "mrs-27s": { "eBay": { median: 12.95, low: 11.95, high: 18.99, n: 8, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-11" } },
  "gnx-27s": { "eBay": { median: 12.95, low: 12.5, high: 13.49, n: 6, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-10" } },
  "chaser-27s": { "eBay": { median: 5.0, low: 2.54, high: 7.99, n: 6, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (precios bajos/atípicos)", lastSale: "2026-12-10" } },
  "s2000-suki-27s": { "eBay": { median: 40.0, low: 34.79, high: 45.0, n: 11, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (rango normal; un atípico de $120)", lastSale: "2026-12-11" } },
  "fj-cruiser-27s": { "eBay": { median: 5.0, low: 5.0, high: 5.0, n: 1, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (débil: 1 venta)", lastSale: "2026-11-27" } },
  "rx7-fd-ft20": { "eBay": { median: 33.99, low: 22.0, high: 38.99, n: 13, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-09" } },
  "silvia-s15-ft20": { "eBay": { median: 24.99, low: 14.99, high: 35.0, n: 11, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-04" } },
  "240sx-s14-ft20": { "eBay": { median: 27.99, low: 22.0, high: 35.0, n: 15, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-04" } },
  "civic-eg-ft20": { "eBay": { median: 30.0, low: 21.99, high: 35.0, n: 13, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-19" } },
  "wrx-sti-ft20": { "eBay": { median: 20.0, low: 16.0, high: 40.0, n: 16, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-11" } },
  "rx7-95-ff20": { "eBay": { median: 29.95, low: 23.0, high: 39.99, n: 17, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-09" } },
  "nsx17-ff20": { "eBay": { median: 6.49, low: 3.99, high: 14.0, n: 6, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-27" } },
  "gtx71-ff20": { "eBay": { median: 8.98, low: 4.27, high: 15.99, n: 13, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-05" } },
  "jaguar-xe-ff20": { "eBay": { median: 8.99, low: 5.0, high: 11.99, n: 8, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-08" } },
  "charger70-ff20": { "eBay": { median: 29.99, low: 16.99, high: 34.95, n: 11, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-06" } },
  "eclipse-re22m5": { "eBay": { median: 30.0, low: 27.49, high: 35.99, n: 9, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-10" } },
  "skyline-bcnr33-re22m5": { "eBay": { median: 26.5, low: 19.96, high: 34.99, n: 12, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-30" } },
  "skyline-bnr34-re22m5": { "eBay": { median: 48.99, low: 29.99, high: 74.99, n: 13, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-10" } },
  "nsx17-re22m5": { "eBay": { median: 6.67, low: 6.36, high: 6.98, n: 2, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (débil: 2 ventas)", lastSale: "2026-11-28" } },
  "lightning-re22m3": { "eBay": { median: 39.99, low: 19.99, high: 50.99, n: 9, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-29" } },
  "gnx-re22m3": { "eBay": { median: 16.5, low: 14.87, high: 19.99, n: 6, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-26" } },
  "firebird77-re22m3": { "eBay": { median: 19.95, low: 15.99, high: 20.99, n: 5, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (débil)", lastSale: "2026-12-08" } },
  "charger68-re22m3": { "eBay": { median: 9.99, low: 7.97, high: 14.87, n: 7, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-29" } },
  "nova70-re22m3": { "eBay": { median: 8.75, low: 6.99, high: 19.95, n: 6, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-06" } },
  "silvia-s14-19of": { "eBay": { median: 24.99, low: 10.0, high: 29.87, n: 9, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-10" } },
  "eclipse-19of": { "eBay": { median: 45.0, low: 34.99, high: 55.0, n: 9, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-10" } },
  "rx7-19of": { "eBay": { median: 35.0, low: 29.99, high: 44.95, n: 11, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-22" } },
  "jetta-19of": { "eBay": { median: 57.99, low: 48.99, high: 79.99, n: 14, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-01" } },
  "skyline-bcnr33-19of": { "eBay": { median: 49.99, low: 40.0, high: 60.0, n: 9, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-03" } },
  "rx7-fd-23a": { "eBay": { median: 6.99, low: 6.99, high: 8.98, n: 3, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (débil)", lastSale: "2026-11-28" } },
  "camaro67-offroad-23a": { "eBay": { median: 7.99, low: 4.0, high: 15.0, n: 8, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-11-23" } },
  "trackhawk-23a": { "eBay": { median: 12.87, low: 7.0, high: 23.99, n: 16, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-06" } },
  "porsche-718-gt4-23a": { "eBay": { median: 15.0, low: 11.99, high: 21.95, n: 12, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-08" } },
  "skyline-bnr34-23a": { "eBay": { median: 26.95, low: 19.5, high: 39.88, n: 22, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío)", lastSale: "2026-12-10" } },
  "challenger-drift-21ff": { "eBay": { median: 9.99, low: 9.99, high: 9.99, n: 2, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (débil: 2 ventas)", lastSale: "2026-11-11" } },
  "ice-charger-21ff": { "eBay": { median: 4.98, low: 3.96, high: 6.0, n: 2, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (débil: 2 ventas)", lastSale: "2026-12-04" } },
  "plymouth-gtx-21ff": { "eBay": { median: 5.94, low: 5.94, high: 5.94, n: 1, fetched: "2026-12-11", source: "eBay, ventas vendidas (suelto en blíster, sin envío) (débil: 1 venta)", lastSale: "2026-11-22" } },
  "pack-jmn13-brian": { "eBay": { median: 75.73, low: 38.47, high: 99, n: 20, fetched: "2026-12-11", source: "eBay, ventas vendidas (set completo, sin envío)", lastSale: "2026-12-11" } }
};

/* Precios en vivo por SET completo (ventas vendidas eBay, sets de 5 nuevos, EE. UU., sin envío, últimos 90 días al 11/12/2026). */
window.SET_SALES = {
  "ff-27s": { median: 54.99, low: 49.99, high: 69.99, n: 6, lastSale: "2026-12-10", source: "eBay, ventas vendidas" },
  "ff-ft20": { median: 115.34, low: 109, high: 120, n: 4, lastSale: "2026-11-19", source: "eBay, ventas vendidas" },
  "ff-ff20": { median: 93.38, low: 75.99, high: 120, n: 8, lastSale: "2026-12-11", source: "eBay, ventas vendidas", note: "Dos formatos con los mismos 5 autos: tarjetas $75.99–$99.00 y caja sellada $87.75–$120.00; la mediana junta los dos." },
  "ff-jmn13": { median: 75.73, low: 38.47, high: 99, n: 20, lastSale: "2026-12-11", source: "eBay, ventas vendidas", note: "Las ventas de $38.47 y $40.48 son atípicas del mismo vendedor; el rango normal es $69.00–$99.00." },
  "ff-re22m5": { median: 119.95, low: 119.95, high: 119.95, n: 1, lastSale: "2026-12-02", source: "eBay, ventas vendidas", note: "Precio débil/provisional: solo 1 venta." }
};
