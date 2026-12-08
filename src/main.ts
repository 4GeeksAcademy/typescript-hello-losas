if (typeof document !== "undefined") {
  import("./style.css").then(() => {
    const app = document.querySelector<HTMLParagraphElement>("#app");
    if (app) {
      app.textContent = "If you can see this, Tailwind is working.";
    }
  });
}

const ROWS = 8;
const COLUMNS = 10;
const FREE = 0;
const OCCUPIED = 1;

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

  for (let row = 0; row < seats.length; row++) {
    const seatRow = seats[row].map((seat) => seat === OCCUPIED ? " X" : " L").join(" ");
    console.log(`${String(row + 1).padStart(2, " ")}  ${seatRow}`);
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
    if (row !== 4 || (column !== 5 && column !== 6)) {
      reserveSeat(almostFullRoom, row, column);
    }
  }
}
showScenario("Sala casi llena", almostFullRoom);

const fullRoom = createSeats();
for (let row = 1; row <= ROWS; row++) {
  for (let column = 1; column <= COLUMNS; column++) {
    reserveSeat(fullRoom, row, column);
  }
}
showScenario("Sala completamente llena", fullRoom);

export {};
