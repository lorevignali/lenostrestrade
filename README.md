# Le nostre strade — sito dei vostri road trip

Sito statico pronto per GitHub Pages, generato con Jekyll. Contiene 4 viaggi
di esempio (Islanda, Scozia, Portogallo, Norvegia) da sostituire con i vostri.

## Come pubblicarlo su GitHub Pages

1. Crea un repository su GitHub (es. `strade-nostre`, oppure chiamalo
   `TUO-USERNAME.github.io` se vuoi che sia il sito principale del tuo account).
2. Nella cartella di questo progetto:
   ```
   git init
   git add .
   git commit -m "Primo commit del sito"
   git branch -M main
   git remote add origin https://github.com/TUO-USERNAME/NOME-REPO.git
   git push -u origin main
   ```
3. Su GitHub: Settings → Pages → Build and deployment → Source: "Deploy from a
   branch" → branch `main`, cartella `/ (root)`. Salva.
4. Dopo un paio di minuti il sito sarà online su
   `https://TUO-USERNAME.github.io/NOME-REPO/` (o `https://TUO-USERNAME.github.io/`
   se hai usato il repo speciale).
5. Apri `_config.yml` e aggiorna `url` e `baseurl` con l'indirizzo vero.

## Come aggiungere un vostro viaggio vero

Copia uno dei file in `_trips/` (es. `_trips/islanda.md`), rinominalo con lo
slug del nuovo viaggio (es. `_trips/croazia.md`) e modifica i campi in cima al
file (il "front matter" tra `---`):

- `title`, `date`, `paese`, `sommario`
- `km`, `giorni`, `periodo` → numeri mostrati nel pannello in alto alla pagina
- `tappe` → lista di soste con `luogo` e `nota`, diventano l'itinerario giorno per giorno.
  Puoi aggiungere anche `giorno` (es. "31 dicembre") per etichettare la tappa con la
  data reale invece del numero progressivo — utile quando più tappe cadono nello
  stesso giorno.
- `posti` → lista di posti consigliati, ognuno con `tipo` (es. "Spot", "Ristorante", "Bar"),
  `nome` e `nota`. Usala per i luoghi da vedere, i ristoranti e i bar dove siete stati.
- `consigli` → lista puntata di consigli pratici
- `budget` / `budget_totale` → tabella spese

Il testo sotto la seconda riga di `---` è il racconto libero del viaggio.

## Come aggiungere le foto vere

Metti le immagini in `assets/images/nome-viaggio/` e nel file del viaggio
sostituisci i blocchi `<div class="ph">foto da aggiungere</div>` in
`_layouts/trip.html` (o direttamente nel markdown del singolo viaggio) con:
```html
<img src="{{ '/assets/images/nome-viaggio/foto1.jpg' | relative_url }}" alt="Descrizione della foto">
```

## Provare il sito in locale (opzionale)

Serve Ruby installato:
```
bundle install
bundle exec jekyll serve
```
Poi apri `http://localhost:4000`.

## Idee di monetizzazione, in ordine di sforzo crescente

1. **Link di affiliazione** (il più semplice da iniziare): Amazon Associates
   per l'attrezzatura da viaggio che usate davvero, Booking.com/Airbnb per gli
   alloggi che consigliate, siti di assicurazione viaggio o noleggio auto.
   Basta aggiungere i link nei testi dei viaggi.
2. **Donazioni volontarie**: un bottone Ko-fi o Buy Me a Coffee nel footer
   (c'è già un commento pronto in `_includes/footer.html`).
3. **Pubblicità display**: Google AdSense, ma conviene solo con traffico
   organico consistente (migliaia di visite al mese), altrimenti rende pochissimo.
4. **Contenuti premium**: mappe GPX o itinerari PDF dettagliati venduti a
   parte tramite Gumroad o simili, mentre il sito resta gratuito come vetrina.
5. **Sponsorizzazioni**: quando il seguito cresce, marchi di attrezzatura
   outdoor o camper possono proporre collaborazioni dirette.

Nessuna di queste richiede modifiche strutturali al sito: si aggiungono per
gradi, quando i contenuti e il traffico lo giustificano.

## Aggiungere un itinerario ancora da fare
Copia `_modello/nuovo-itinerario.md` in `_trips/`, compilalo (ogni tappa con `lat` e `lon`) e pubblica:
compare nella sezione "Dove sogniamo di andare" della home, con mappa e tappe ma senza foto.
