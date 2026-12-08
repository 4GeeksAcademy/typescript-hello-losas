const ROWS = 8;
const COLUMNS = 10;
const FREE = 0;
const OCCUPIED = 1;
const LAYOUT_STORAGE_KEY = "cinemap-seat-layout";

// Crea una sala vacía con 8 filas y 10 columnas.
function createSeats(): number[][] {
  const seats: number[][] = [];

  for (let row = 0; row < ROWS; row++) {
    seats.push(Array<number>(COLUMNS).fill(FREE));
  }

  return seats;
}

// Imprime la sala con encabezados y una leyenda fácil de leer.
function displaySeats(seats: number[][]): void {
  console.log("    " + Array.from({ length: COLUMNS }, (_, column) => String(column + 1).padStart(2, " ")).join(" "));

  let row = 0;
  while (row < seats.length) {
    const seatRow = seats[row].map((seat) => seat === OCCUPIED ? " X" : " L").join(" ");
    console.log(`${String(row + 1).padStart(2, " ")}  ${seatRow}`);
    row++;
  }

  console.log("X = ocupado | L = libre");
}

// Reserva una posición si está dentro de la sala y todavía está libre.
function reserveSeat(seats: number[][], row: number, column: number): boolean {
  const rowIndex = row - 1;
  const columnIndex = column - 1;

  if (
    !Number.isInteger(row) || !Number.isInteger(column) ||
    rowIndex < 0 || rowIndex >= seats.length ||
    columnIndex < 0 || columnIndex >= seats[rowIndex]?.length ||
    seats[rowIndex][columnIndex] === OCCUPIED
  ) {
    console.log(`No se pudo reservar el asiento ${row}-${column}: no existe o ya está ocupado.`);
    return false;
  }

  seats[rowIndex][columnIndex] = OCCUPIED;
  console.log(`Reserva confirmada para el asiento ${row}-${column}.`);
  return true;
}

// Libera un asiento que ya tenía una reserva.
function releaseSeat(seats: number[][], row: number, column: number): boolean {
  const rowIndex = row - 1;
  const columnIndex = column - 1;

  if (
    !Number.isInteger(row) || !Number.isInteger(column) ||
    rowIndex < 0 || rowIndex >= seats.length ||
    columnIndex < 0 || columnIndex >= seats[rowIndex]?.length ||
    seats[rowIndex][columnIndex] === FREE
  ) {
    console.log(`No se pudo cancelar la reserva del asiento ${row}-${column}: no existe o está libre.`);
    return false;
  }

  seats[rowIndex][columnIndex] = FREE;
  console.log(`Reserva cancelada para el asiento ${row}-${column}.`);
  return true;
}

// Prepara una distribución inicial para que el mapa web muestre reservas existentes.
function createSampleSeats(): number[][] {
  const seats = createSeats();
  const positions = Array.from({ length: ROWS * COLUMNS }, (_, index) => index);

  for (let index = positions.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [positions[index], positions[randomIndex]] = [positions[randomIndex], positions[index]];
  }

  for (const position of positions.slice(0, 10)) {
    const row = Math.floor(position / COLUMNS);
    const column = position % COLUMNS;
    seats[row][column] = OCCUPIED;
  }

  const previousLayout = sessionStorage.getItem(LAYOUT_STORAGE_KEY);
  if (previousLayout === JSON.stringify(seats)) {
    const occupiedPosition = positions[0];
    const freePosition = positions[10];
    seats[Math.floor(occupiedPosition / COLUMNS)][occupiedPosition % COLUMNS] = FREE;
    seats[Math.floor(freePosition / COLUMNS)][freePosition % COLUMNS] = OCCUPIED;
  }

  sessionStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(seats));
  return seats;
}

// Devuelve la cantidad de asientos ocupados y libres, en ese orden.
function countSeats(seats: number[][]): number[] {
  let occupied = 0;
  let available = 0;

  for (const row of seats) {
    for (const seat of row) {
      if (seat === OCCUPIED) {
        occupied++;
      } else {
        available++;
      }
    }
  }

  return [occupied, available];
}

// Encuentra el primer par de asientos libres contiguos en la misma fila.
function findAdjacentSeats(seats: number[][]): number[][] {
  for (let row = 0; row < seats.length; row++) {
    for (let column = 0; column < seats[row].length - 1; column++) {
      if (seats[row][column] === FREE && seats[row][column + 1] === FREE) {
        return [[row + 1, column + 1], [row + 1, column + 2]];
      }
    }
  }

  return [];
}

// Muestra el estado, el conteo y la búsqueda de asientos para cada escenario.
function showScenario(title: string, seats: number[][]): void {
  console.log(`\n=== ${title} ===`);
  displaySeats(seats);

  const [occupied, available] = countSeats(seats);
  console.log(`Asientos ocupados: ${occupied} | Asientos disponibles: ${available}`);

  const adjacentSeats = findAdjacentSeats(seats);
  if (adjacentSeats.length > 0) {
    console.log(`Primer par contiguo disponible: ${adjacentSeats[0][0]}-${adjacentSeats[0][1]} y ${adjacentSeats[1][0]}-${adjacentSeats[1][1]}`);
  } else {
    console.log("No hay dos asientos libres contiguos.");
  }
}

// Renderiza la interfaz web y gestiona las reservas desde el mapa.
function initializeSeatApp(): void {
  const app = document.querySelector<HTMLElement>("#app");
  if (!app) return;

  let seats = createSampleSeats();
  let statusMessage = "Sala lista. Elige un asiento disponible.";

  const render = (): void => {
    sessionStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(seats));
    const [occupied, available] = countSeats(seats);
    const adjacentSeats = findAdjacentSeats(seats);
    const columnLabels = Array.from({ length: COLUMNS }, (_, index) => String.fromCharCode(65 + index));
    const adjacentLabel = adjacentSeats.length === 2
      ? `${adjacentSeats[0][0]}${columnLabels[adjacentSeats[0][1] - 1]} + ${adjacentSeats[1][0]}${columnLabels[adjacentSeats[1][1] - 1]}`
      : "Sin pares disponibles";
    const seatCells = seats.map((row, rowIndex) => `
      <span class="row-label" aria-hidden="true">${rowIndex + 1}</span>
      ${row.map((seat, columnIndex) => {
        const code = `${rowIndex + 1}${columnLabels[columnIndex]}`;
        const isOccupied = seat === OCCUPIED;
        return `<button class="seat ${isOccupied ? "seat-occupied" : "seat-free"}" type="button" data-row="${rowIndex + 1}" data-column="${columnIndex + 1}" aria-label="Asiento ${code}, ${isOccupied ? "ocupado, pulsa para liberar" : "libre, pulsa para reservar"}"><span class="seat-shape" aria-hidden="true"></span></button>`;
      }).join("")}
    `).join("");

    app.innerHTML = `
      <div class="app-shell">
        <header class="topbar">
          <a class="brand" href="#" aria-label="Cinemap, inicio">
            <span class="brand-mark" aria-hidden="true">C</span>
            <span>cine<span class="brand-light">map</span></span>
          </a>
          <span class="live-label"><span class="live-dot"></span> RESERVAS EN VIVO</span>
          <div class="topbar-session"><span>HOY</span><strong>20:30</strong></div>
        </header>

        <main class="main-content">
          <section class="page-heading" aria-labelledby="page-title">
            <div>
              <p class="eyebrow">EXPERIENCIA DE CINE <span>/</span> SALA 04</p>
              <h1 id="page-title">Tu noche,<br class="mobile-break" /> tu lugar.</h1>
            </div>
            <div class="session-stamp"><span class="stamp-label">FUNCIÓN</span><span class="stamp-time">20:30</span><span class="stamp-day">HOY · SALA 04</span></div>
          </section>

          <div class="workspace">
            <section class="seat-panel" aria-labelledby="seat-map-title">
              <div class="panel-heading">
                <div><p class="section-kicker">01 / SELECCIÓN</p><h2 id="seat-map-title">Mapa de asientos</h2><p class="panel-copy">Elige tu lugar para la función</p></div>
                <div class="available-count"><strong>${String(available).padStart(2, "0")}</strong><span>DISPONIBLES</span></div>
              </div>

              <div class="screen" aria-label="Pantalla del cine"><span></span><small>PANTALLA</small></div>

              <div class="seat-grid" role="group" aria-label="Asientos de la sala, filas 1 a 8 y columnas A a J">
                <span class="corner-label" aria-hidden="true">FILA</span>
                ${columnLabels.map((label) => `<span class="column-label" aria-hidden="true">${label}</span>`).join("")}
                ${seatCells}
              </div>

              <div class="map-footer">
                <div class="legend" aria-label="Leyenda">
                  <span><i class="legend-seat legend-free"></i> Libre</span>
                  <span><i class="legend-seat legend-occupied"></i> Ocupado</span>
                </div>
                <p class="seat-hint">Pulsa uno libre para reservar o uno ocupado para liberarlo</p>
              </div>
              <p class="status-message" role="status" aria-live="polite">${statusMessage}</p>
            </section>

            <aside class="booking-panel" aria-label="Resumen de la sala">
              <div class="booking-top"><span class="section-kicker">02 / RESUMEN</span><span class="room-number">04</span></div>
              <div class="booking-copy"><p class="booking-overline">TU SALA</p><h2>Un buen plan<br />empieza aquí.</h2><p>Encuentra tu sitio y disfruta de la función.</p></div>
              <div class="stats-list">
                <div class="stat-row"><span>Asientos libres</span><strong>${available}</strong></div>
                <div class="stat-row"><span>Asientos ocupados</span><strong>${occupied}</strong></div>
              </div>
              <div class="adjacent-box"><span class="adjacent-icon" aria-hidden="true">↔</span><div><small>PRIMER PAR CONTIGUO</small><strong>${adjacentLabel}</strong></div></div>
              <p class="status-copy">${statusMessage}</p>
              <div class="booking-actions">
                <button class="fill-button" type="button" data-fill><span aria-hidden="true">■</span> Ocupar sala</button>
                <button class="reset-button" type="button" data-reset><span aria-hidden="true">↺</span> Reiniciar sala</button>
              </div>
            </aside>
          </div>

          <footer class="page-footer"><span>CINEMAP <i></i> SALA 04</span><span>FUNCIÓN DE HOY <b>20:30</b></span></footer>
        </main>
      </div>
    `;
  };

  app.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const seatButton = target.closest<HTMLButtonElement>("button[data-row]");
    if (seatButton) {
      const row = Number(seatButton.dataset.row);
      const column = Number(seatButton.dataset.column);
      const seatCode = `${row}${String.fromCharCode(64 + column)}`;
      if (seats[row - 1]?.[column - 1] === OCCUPIED) {
        if (releaseSeat(seats, row, column)) {
          statusMessage = `Reserva cancelada para el asiento ${seatCode}.`;
        } else {
          statusMessage = `No se pudo liberar el asiento ${seatCode}.`;
        }
      } else {
        if (reserveSeat(seats, row, column)) {
          statusMessage = `Reserva confirmada para el asiento ${seatCode}.`;
        } else {
          statusMessage = `No se pudo reservar el asiento ${seatCode}.`;
        }
      }
      render();
      return;
    }

    if (target.closest("[data-fill]")) {
      for (let row = 0; row < seats.length; row++) {
        for (let column = 0; column < seats[row].length; column++) {
          seats[row][column] = OCCUPIED;
        }
      }
      statusMessage = "Sala completa. Todos los asientos están ocupados.";
      render();
      return;
    }

    if (target.closest("[data-reset]")) {
      seats = createSeats();
      statusMessage = "Sala reiniciada. Todos los asientos están libres.";
      render();
    }
  });

  render();
}

// Ejecuta los escenarios de consola requeridos para probar la sala.
function runConsoleScenarios(): void {
  const emptyRoom = createSeats();
  showScenario("Sala vacía", emptyRoom);

  const partialRoom = createSeats();
  reserveSeat(partialRoom, 1, 1);
  reserveSeat(partialRoom, 1, 2);
  reserveSeat(partialRoom, 4, 6);
  reserveSeat(partialRoom, 8, 10);
  reserveSeat(partialRoom, 1, 1);
  showScenario("Sala parcialmente ocupada", partialRoom);

  const almostFullRoom = createSeats();
  for (let row = 1; row <= ROWS; row++) {
    for (let column = 1; column <= COLUMNS; column++) {
      if ((row !== 4 || column !== 5) && (row !== 7 || column !== 3)) {
        reserveSeat(almostFullRoom, row, column);
      }
    }
  }
  showScenario("Sala casi llena", almostFullRoom);

  const adjacentRoom = createSeats();
  for (let row = 1; row <= ROWS; row++) {
    for (let column = 1; column <= COLUMNS; column++) {
      if (row !== 4 || (column !== 5 && column !== 6)) {
        reserveSeat(adjacentRoom, row, column);
      }
    }
  }
  showScenario("Sala casi llena con par contiguo", adjacentRoom);

  const fullRoom = createSeats();
  for (let row = 1; row <= ROWS; row++) {
    for (let column = 1; column <= COLUMNS; column++) {
      reserveSeat(fullRoom, row, column);
    }
  }
  showScenario("Sala completamente llena", fullRoom);
}

if (typeof document === "undefined") {
  runConsoleScenarios();
} else {
  import("./style.css").then(initializeSeatApp);
}

export {};
