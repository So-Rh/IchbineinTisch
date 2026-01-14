const leftLine = document.querySelector(".line.left");
const rightLine = document.querySelector(".line.right");
const contentContainer = document.querySelector(".content-container");
const contentElements = document.querySelectorAll(".content");

// Prüfe ob Bilder geladen wurden
contentElements.forEach((el) => {
  if (el.classList.contains("image")) {
    const img = el.querySelector("img");
    if (img) {
      const src = img.getAttribute("src");
      // Prüfe ob src ein gültiges Bild-URL ist (nicht leer)
      if (src && src.trim() !== "") {
        el.classList.add("has-image");
        // Event Listener für erfolgreiches Laden
        img.addEventListener("load", () => {
          el.classList.add("has-image");
        });
        // Event Listener für Fehler beim Laden
        img.addEventListener("error", () => {
          console.warn("Bild konnte nicht geladen werden:", src);
          el.classList.remove("has-image");
        });
      }
    }
  }
});

const totalElements = contentElements.length; // 18 Elemente
const maxLineOpen = 50; // Maximale Öffnung der Linien in vw (bis zum Bildschirmrand: 50% von der Mitte)

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const scrollHeight = document.body.scrollHeight - window.innerHeight;
  const progress = Math.min(scrollTop / scrollHeight, 1);

  // Berechne aktuelles Element (0-17)
  const segmentSize = 1 / totalElements;
  let currentSegment = Math.floor(progress / segmentSize);
  currentSegment = Math.min(currentSegment, totalElements - 1);

  // Progress innerhalb des aktuellen Segments (0-1)
  const segmentProgress = (progress % segmentSize) / segmentSize;

  // Linien-Animation: Gleichmäßige Geschwindigkeit beim Öffnen und Schließen
  // Ähnlich der Referenz-Website: schnelles Öffnen, dann halten, dann schnelles Schließen
  let lineOpenAmount = 0;
  let contentOpacity = 0;

  // Timing ähnlich der Referenz-Website: gleichmäßige Geschwindigkeit beim Öffnen/Schließen
  // 0-25%: Öffnen, 25-70%: Offen halten, 70-100%: Schließen
  if (segmentProgress < 0.25) {
    // Erste 25%: Linien öffnen schnell - Inhalt erscheint
    const openProgress = segmentProgress / 0.25;
    lineOpenAmount = maxLineOpen * openProgress;
    contentOpacity = openProgress;
  } else if (segmentProgress < 0.7) {
    // 25%-70%: Linien vollständig geöffnet - Inhalt sichtbar
    lineOpenAmount = maxLineOpen;
    contentOpacity = 1;
  } else {
    // 70%-100%: Linien schließen schnell (für nächstes Element) - Inhalt verschwindet
    const closeProgress = (segmentProgress - 0.7) / 0.3;
    lineOpenAmount = maxLineOpen * (1 - closeProgress);
    contentOpacity = 1 - closeProgress;
  }

  // Linien animieren - von der Mitte nach außen
  // Links: bewegt sich von Mitte (50%) nach links
  // Rechts: bewegt sich von Mitte (50%) nach rechts
  leftLine.style.transform = `translateX(-${lineOpenAmount}vw)`;
  rightLine.style.transform = `translateX(${lineOpenAmount}vw)`;

  // Content-Container clippen: nur Bereich zwischen Linien sichtbar
  // Bei 100vw Breite: 50vw = 50%, 1vw = 1%
  // linke Linie Position: 50vw - openAmount vw = (50 - openAmount)vw = (50 - openAmount)%
  // rechte Linie Position: 50vw + openAmount vw = (50 + openAmount)vw = (50 + openAmount)%
  // clip-path: inset(oben rechts unten links) in Prozent
  const leftClipPercent = 50 - lineOpenAmount;
  const rightClipPercent = 50 + lineOpenAmount;
  contentContainer.style.clipPath = `inset(0 ${100 - rightClipPercent}% 0 ${leftClipPercent}%)`;

  // Aktiviere nur das aktuelle Element - Texte immer vollständig sichtbar (opacity: 1 wenn aktiv)
  contentElements.forEach((el, index) => {
    if (index === currentSegment) {
      // Für Texte: immer opacity 1 wenn aktiv (keine Deckkraft-Änderung)
      // Für Bilder: opacity basierend auf contentOpacity
      if (el.classList.contains("text")) {
        el.style.opacity = contentOpacity > 0 ? 1 : 0;
      } else {
        el.style.opacity = contentOpacity;
      }
      
      // Positionierung: Content genau zwischen den Linien ausrichten
      // Linke Linie: left: 50%, transform: translateX(-lineOpenAmount vw)
      // Die linke Kante der linken Linie ist also bei: 50% - lineOpenAmount vw - 1px (Linie ist 2px breit)
      // Rechte Linie: right: 50%, transform: translateX(lineOpenAmount vw)
      // Die rechte Kante der rechten Linie ist also bei: 50% + lineOpenAmount vw + 1px
      // Content soll direkt an den Linien kleben
      const availableWidth = 2 * lineOpenAmount; // in vw
      
      // Positioniere Content: linke Kante direkt an der linken Linie
      // Die linke Linie Mitte ist bei: 50% - lineOpenAmount vw
      // Die linke Kante der Linie (2px breit) ist bei: 50% - lineOpenAmount vw - 1px
      // Wir positionieren den Content so, dass seine linke Kante genau dort ist
      el.style.left = `calc(50% - ${lineOpenAmount}vw - 1px)`;
      el.style.transform = `translate(0, -50%)`;
      
      // Text-Verzerrung: Container-Breite basierend auf Linienöffnung
      // Der Text wird durch den verfügbaren Platz zwischen den Linien gequetscht
      if (el.classList.contains("text")) {
        const textContainer = el;
        const textP = el.querySelector("p");
        if (textP && textContainer) {
          // Die verfügbare Breite ist die Breite zwischen den Linien
          // Mindestbreite für besseren Effekt
          const minWidth = 5; // Sehr schmal am Anfang (mehrere Zeilen)
          // Breite genau zwischen den Linien: Abstand zwischen den Linien + beide Linienbreiten (2px)
          // Die Breite sollte sein: 2 * lineOpenAmount vw + 2px (Abstand + beide Linien)
          const containerWidthVw = Math.max(minWidth, availableWidth);
          // Verwende calc() um vw und px zu kombinieren
          textContainer.style.maxWidth = `calc(${containerWidthVw}vw + 2px)`;
          textContainer.style.width = `calc(${containerWidthVw}vw + 2px)`;
          
          // Letter-spacing anpassen: bei sehr schmalen Breiten mehr Abstand zwischen Buchstaben
          // damit einzelne Buchstaben besser umbrechen können
          let letterSpacing = 0;
          if (containerWidth < 10) {
            // Bei sehr schmalen Breiten: Buchstaben mit mehr Abstand
            letterSpacing = (10 - containerWidth) * 0.05; // Bis zu 0.5em bei sehr schmal
          }
          textP.style.letterSpacing = `${letterSpacing}em`;
          
          // Optional: horizontale Skalierung für zusätzlichen "gequetschten" Effekt
          // Wenn Linien fast geschlossen sind, zusätzlich skalieren
          // Transform-Origin auf links setzen für linksbündige Skalierung
          const scaleX = lineOpenAmount < 5 ? Math.max(0.1, lineOpenAmount / 5) : 1.0;
          textP.style.transform = `scaleX(${scaleX})`;
          textP.style.transformOrigin = `left center`;
        }
      }
      
      // Auch für Bilder: genau zwischen den Linien positionieren
      if (el.classList.contains("image")) {
        const imageAvailableWidth = 2 * lineOpenAmount;
        // Gleiche Positionierung wie Text: linke Kante an der linken Linie
        el.style.left = `calc(50% - ${lineOpenAmount}vw - 1px)`;
        el.style.transform = `translate(0, -50%)`;
        // Bilder nutzen die volle Breite zwischen den Linien + Linienbreiten
        el.style.maxWidth = `calc(${imageAvailableWidth}vw + 2px)`;
        el.style.width = `calc(${imageAvailableWidth}vw + 2px)`;
      }
    } else {
      el.style.opacity = 0;
      el.style.left = `50%`;
      el.style.transform = `translate(-50%, -50%)`;
      // Reset Text-Transform für nicht-aktive Elemente
      if (el.classList.contains("text")) {
        const textContainer = el;
        const textP = el.querySelector("p");
        if (textP && textContainer) {
          textP.style.transform = `scaleX(1)`;
          textP.style.transformOrigin = `left center`;
          textP.style.letterSpacing = `0em`;
          textContainer.style.maxWidth = `60vw`;
          textContainer.style.width = `auto`;
        }
      }
      // Reset für Bilder
      if (el.classList.contains("image")) {
        el.style.maxWidth = `60vw`;
        el.style.width = `auto`;
      }
    }
  });
});
