# bia-mia
Sito mostra fotografica Bià Mia Rotary Abbiategrasso

Sito statico: HTML, CSS e JavaScript senza dipendenze né build. Per provarlo in locale:

```sh
python3 -m http.server 8000
```

## Struttura

```
index.html            pagina principale
iscrizione.html       modulo di iscrizione (Tally, caricato solo dopo il consenso)
privacy.html          informativa privacy e cookie
assets/
  css/fonts.css       @font-face dei font locali
  css/style.css       stile del sito (index e privacy)
  css/iscrizione.css  stile della pagina di iscrizione
  css/consent.css     banner del consenso
  js/main.js          countdown e regolamento (ricerca, apri/chiudi)
  js/consent.js       consenso privacy per i servizi esterni
  fonts/              Instrument Serif e Open Sans (woff2, latin + latin-ext)
  img/                foto, loghi sponsor e organizzatori
logo/                 loghi BiàMia in SVG
regolamento/          regolamento scaricabile (PDF e Word)
```

## Privacy

Il sito non contatta server esterni: font, immagini e script sono locali.
Gli unici contenuti di terze parti (oggi solo Tally) sono elencati in
`SERVICES` dentro `assets/js/consent.js` e vengono caricati solo con il
consenso. Se si aggiunge un servizio: aggiungerlo lì, aggiornare la tabella
in `privacy.html` e aumentare `VERSION` per riproporre il banner.
